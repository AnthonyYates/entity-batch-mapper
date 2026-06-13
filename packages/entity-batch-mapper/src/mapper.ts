import {
  EntityBatchMapperSpec,
  EntityBatchPreview,
  EntityGraphNode,
  MassInsertPayload,
  MassUpsertPayload,
  OperationMode,
  TableBatchPreview,
  UpsertPayloadOptions
} from "./types.js";

function encodeValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function projectRow(columns: string[], row: Record<string, unknown>): string[] {
  return columns.map((column) => encodeValue(row[column]));
}

function mergeTables(target: TableBatchPreview, incoming: TableBatchPreview): void {
  if (target.columns.join("|") !== incoming.columns.join("|")) {
    throw new Error(`Conflicting column definitions for physical table '${target.physicalTableName}'.`);
  }

  for (const sourceName of incoming.sourceTableNames) {
    if (!target.sourceTableNames.includes(sourceName)) {
      target.sourceTableNames.push(sourceName);
    }
  }

  target.rows.push(...incoming.rows);
}

function tableStorageKey(table: TableBatchPreview): string {
  return table.physicalTableName;
}

function resolveColumns(
  baseColumns: string[],
  rows: Record<string, unknown>[],
  dynamicPrefixes: string[] | undefined,
): string[] {
  if (!dynamicPrefixes || dynamicPrefixes.length === 0) {
    return baseColumns;
  }

  const seen = new Set(baseColumns);
  const dynamicColumns = new Set<string>();

  for (const row of rows) {
    for (const column of Object.keys(row)) {
      if (seen.has(column)) {
        continue;
      }

      if (!dynamicPrefixes.some((prefix) => column.startsWith(prefix))) {
        continue;
      }

      dynamicColumns.add(column);
    }
  }

  if (dynamicColumns.size === 0) {
    return baseColumns;
  }

  return [
    ...baseColumns,
    ...Array.from(dynamicColumns).sort((left, right) => left.localeCompare(right)),
  ];
}

export class EntityBatchMapper {
  private readonly specs = new Map<string, EntityBatchMapperSpec<unknown>>();
  private nextExecutionOrder = 0;

  register<TEntity>(spec: EntityBatchMapperSpec<TEntity>): this {
    this.specs.set(spec.entityType, spec as EntityBatchMapperSpec<unknown>);
    return this;
  }

  mapEntity<TEntity>(entityType: string, entity: TEntity, operation: OperationMode = "insert"): EntityBatchPreview {
    return this.mapEntities(entityType, [entity], operation);
  }

  mapEntities<TEntity>(entityType: string, entities: TEntity[], operation: OperationMode = "insert"): EntityBatchPreview {
    this.nextExecutionOrder = 0;
    const spec = this.specs.get(entityType);

    if (!spec) {
      return {
        entityType,
        operation,
        tables: [],
        graph: []
      };
    }

    const result = this.mapSpecRecursive(spec, entities as unknown[], operation, spec.entityType, new Set([spec.entityType]));

    const orderedTables = [...result.tables.values()]
      .sort((left, right) => left.executionOrder - right.executionOrder)
      .map((table, index) => ({ ...table, executionOrder: index }));

    return {
      entityType,
      operation,
      tables: orderedTables,
      graph: result.graph
    };
  }

  toInsertPayload(preview: EntityBatchPreview): MassInsertPayload[] {
    return [...preview.tables]
      .sort((left, right) => left.executionOrder - right.executionOrder)
      .map((table) => {
      this.validateTableShape(table);
      this.validateInsertRules(table);

      return {
        tableName: table.physicalTableName,
        columns: table.columns,
        data: table.rows.map((row) => row.values)
      };
    });
  }

  toUpsertPayload(preview: EntityBatchPreview, options: UpsertPayloadOptions = {}): MassUpsertPayload[] {
    const defaultDeleteUnmatched = options.deleteUnmatched ?? false;
    const defaultNomatchAction = options.nomatchAction ?? "NoChange";

    return [...preview.tables]
      .sort((left, right) => left.executionOrder - right.executionOrder)
      .map((table) => {
      this.validateTableShape(table);
      this.validateUpsertRules(table);

      const isUdefTable = table.tableKind === "udef-small" || table.tableKind === "udef-large";

      return {
        tableName: table.physicalTableName,
        columns: table.columns,
        keys: table.keys,
        deleteUnmatched: isUdefTable ? false : defaultDeleteUnmatched,
        nomatchAction: isUdefTable ? "NoChange" : defaultNomatchAction,
        data: table.rows.map((row) => row.values)
      };
    });
  }

  private validateTableShape(table: TableBatchPreview): void {
    if (table.columns.length === 0) {
      throw new Error(`Table '${table.physicalTableName}' has no columns.`);
    }

    for (const [index, row] of table.rows.entries()) {
      if (row.values.length !== table.columns.length) {
        throw new Error(
          `Table '${table.physicalTableName}' row ${index} has ${row.values.length} values but ${table.columns.length} columns are defined.`
        );
      }
    }
  }

  private validateInsertRules(table: TableBatchPreview): void {
    if (table.tableKind === "extra" && table.primaryKeyColumn && table.columns.includes(table.primaryKeyColumn)) {
      throw new Error(
        `Insert payload for extra table '${table.physicalTableName}' must not contain primary key column '${table.primaryKeyColumn}'.`
      );
    }
  }

  private validateUpsertRules(table: TableBatchPreview): void {
    if (table.keys.length === 0) {
      throw new Error(`Upsert payload for table '${table.physicalTableName}' requires at least one key column.`);
    }

    const isUdefTable = table.tableKind === "udef-small" || table.tableKind === "udef-large";
    if (isUdefTable && table.keys.length !== 1) {
      // Keep v1 strict for safer defaults: owner key only.
      throw new Error(`UDEF upsert for table '${table.physicalTableName}' expects exactly one owner key column in v1.`);
    }

  }

  private mapSpecRecursive(
    spec: EntityBatchMapperSpec<unknown>,
    entities: unknown[],
    operation: OperationMode,
    pathPrefix: string,
    ancestry: Set<string>
  ): { tables: Map<string, TableBatchPreview>; graph: EntityGraphNode[] } {
    const rows = entities.flatMap((entity) => spec.extractRows(entity));
    const rootColumns = resolveColumns(spec.columns, rows, spec.dynamicColumnPrefixes);
    const root = this.buildTable(
      spec.tableName,
      spec.physicalTableName ?? spec.tableName,
      rootColumns,
      spec.keys ?? [],
      rows,
      operation,
      spec.tableKind ?? "built-in",
      spec.primaryKeyColumn
    );

    const tables = new Map<string, TableBatchPreview>();
    tables.set(tableStorageKey(root), root);

    const graphRoot: EntityGraphNode = {
      entityType: spec.entityType,
      tableName: spec.tableName,
      physicalTableName: spec.physicalTableName ?? spec.tableName,
      path: pathPrefix,
      rowCount: rows.length,
      childTables: []
    };
    const graph: EntityGraphNode[] = [graphRoot];

    for (const child of spec.children ?? []) {
      const childRows = entities.flatMap((entity) => {
        const childValues = (entity as Record<string, unknown>)[child.propertyName];
        return child.extractRows(childValues, entity).map((row) => ({ ...row }));
      });

      if (childRows.length > 0) {
        const childColumns = resolveColumns(child.columns, childRows, child.dynamicColumnPrefixes);
        const childTable = this.buildTable(
          child.tableName,
          child.physicalTableName ?? child.tableName,
          childColumns,
          child.keys ?? [],
          childRows,
          operation,
          child.tableKind ?? "built-in",
          child.primaryKeyColumn
        );

        const existingTable = tables.get(tableStorageKey(childTable));
        if (existingTable) {
          mergeTables(existingTable, childTable);
        } else {
          tables.set(tableStorageKey(childTable), childTable);
        }

        if (!graphRoot.childTables.includes(child.tableName)) {
          graphRoot.childTables.push(child.tableName);
        }
      }

      graph.push({
        entityType: child.entityType,
        tableName: child.tableName,
        physicalTableName: child.physicalTableName ?? child.tableName,
        path: `${pathPrefix}.${child.propertyName}`,
        rowCount: childRows.length,
        childTables: []
      });

      if (!child.linkedEntityType || !child.extractEntities) {
        continue;
      }

      const linkedSpec = this.specs.get(child.linkedEntityType);
      if (!linkedSpec) {
        continue;
      }

      if (ancestry.has(child.linkedEntityType)) {
        continue;
      }

      const childEntities = entities.flatMap((entity) => {
        const value = (entity as Record<string, unknown>)[child.propertyName];
        return child.extractEntities ? child.extractEntities(value, entity) : [];
      });

      if (childEntities.length === 0) {
        continue;
      }

      const nextAncestry = new Set(ancestry);
      nextAncestry.add(child.linkedEntityType);
      const nested = this.mapSpecRecursive(
        linkedSpec,
        childEntities,
        operation,
        `${pathPrefix}.${child.propertyName}`,
        nextAncestry
      );

      for (const nestedTable of nested.tables.values()) {
        const tableMatch = tables.get(tableStorageKey(nestedTable));
        if (tableMatch) {
          mergeTables(tableMatch, nestedTable);
        } else {
          tables.set(tableStorageKey(nestedTable), nestedTable);
        }

        if (!graphRoot.childTables.includes(nestedTable.tableName)) {
          graphRoot.childTables.push(nestedTable.tableName);
        }
      }

      graph.push(...nested.graph);
    }

    return { tables, graph };
  }

  private buildTable(
    tableName: string,
    physicalTableName: string,
    columns: string[],
    keys: string[],
    rows: Record<string, unknown>[],
    mode: OperationMode,
    tableKind: TableBatchPreview["tableKind"],
    primaryKeyColumn?: string
  ): TableBatchPreview {
    const batch: TableBatchPreview = {
      tableName,
      physicalTableName,
      sourceTableNames: [tableName],
      mode,
      tableKind,
      executionOrder: this.nextExecutionOrder++,
      columns,
      keys,
      rows: rows.map((row) => ({ values: projectRow(columns, row) }))
    };

    if (primaryKeyColumn) {
      batch.primaryKeyColumn = primaryKeyColumn;
    }

    return batch;
  }
}
