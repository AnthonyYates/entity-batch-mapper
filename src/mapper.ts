import {
  EntityBatchMapperSpec,
  EntityBatchPreview,
  EntityGraphNode,
  MassInsertPayload,
  MassUpsertPayload,
  OperationMode,
  TableBatchPreview,
  UpsertPayloadOptions,
  columnsToNames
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
  const targetColumns = new Set(target.columns);
  const incomingColumns = new Set(incoming.columns);
  const sameColumnSet =
    targetColumns.size === incomingColumns.size &&
    [...targetColumns].every((column) => incomingColumns.has(column));

  if (!sameColumnSet) {
    throw new Error(`Conflicting column definitions for physical table '${target.physicalTableName}'.`);
  }

  for (const sourceName of incoming.sourceTableNames) {
    if (!target.sourceTableNames.includes(sourceName)) {
      target.sourceTableNames.push(sourceName);
    }
  }

  // Re-project incoming rows onto the target column order in case the two
  // sources resolved the same column set in a different order.
  if (target.columns.join("|") === incoming.columns.join("|")) {
    target.rows.push(...incoming.rows);
    return;
  }

  const incomingIndexByColumn = new Map(incoming.columns.map((column, index) => [column, index]));
  for (const row of incoming.rows) {
    const reordered = target.columns.map((column) => {
      const index = incomingIndexByColumn.get(column);
      return index === undefined ? "" : row.values[index]!;
    });
    target.rows.push({ ...row, values: reordered });
  }
}

function tableStorageKey(table: TableBatchPreview): string {
  return table.physicalTableName;
}

interface ResolvedColumns {
  columns: string[];
  udefColumns: string[];
}

function resolveColumns(
  baseColumns: string[],
  rows: Record<string, unknown>[],
  dynamicPrefixes: string[] | undefined,
  includeUdef: boolean,
): ResolvedColumns {
  const base = new Set(baseColumns);
  const prefixes = dynamicPrefixes ?? [];
  const extraColumns = new Set<string>();
  const udefColumns = new Set<string>();

  if (prefixes.length === 0 && !includeUdef) {
    return { columns: baseColumns, udefColumns: [] };
  }

  for (const row of rows) {
    for (const column of Object.keys(row)) {
      if (base.has(column) || extraColumns.has(column) || udefColumns.has(column)) {
        continue;
      }

      const matchedPrefix = prefixes.some((prefix) => prefix.length > 0 && column.startsWith(prefix));
      if (matchedPrefix) {
        extraColumns.add(column);
      } else if (includeUdef) {
        udefColumns.add(column);
      }
    }
  }

  if (extraColumns.size === 0 && udefColumns.size === 0) {
    return { columns: baseColumns, udefColumns: [] };
  }

  const dynamicSorted = [...extraColumns, ...udefColumns].sort((left, right) => left.localeCompare(right));
  return {
    columns: [...baseColumns, ...dynamicSorted],
    udefColumns: [...udefColumns].sort((left, right) => left.localeCompare(right)),
  };
}

export class EntityBatchMapper {
  private readonly specs = new Map<string, EntityBatchMapperSpec<unknown>>();
  private nextExecutionOrder = 0;

  register<TEntity>(spec: EntityBatchMapperSpec<TEntity>): this {
    this.validateSpec(spec);
    this.specs.set(spec.entityType, spec as EntityBatchMapperSpec<unknown>);
    return this;
  }

  private validateSpec<TEntity>(spec: EntityBatchMapperSpec<TEntity>): void {
    if (!spec.entityType) {
      throw new Error("Entity spec requires a non-empty entityType.");
    }

    if (this.specs.has(spec.entityType)) {
      throw new Error(`Entity type '${spec.entityType}' is already registered.`);
    }

    const baseColumns = new Set(columnsToNames(spec.columns));
    for (const key of spec.keys ?? []) {
      if (!baseColumns.has(key)) {
        throw new Error(
          `Entity spec '${spec.entityType}' declares key column '${key}' that is not present in its columns.`
        );
      }
    }

    for (const child of spec.children ?? []) {
      const childColumns = new Set(columnsToNames(child.columns));
      for (const key of child.keys ?? []) {
        if (!childColumns.has(key)) {
          throw new Error(
            `Child projection '${child.tableName}' on '${spec.entityType}' declares key column '${key}' that is not present in its columns.`
          );
        }
      }
    }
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

      // UDEF columns are excluded from insert payloads; base and extra columns remain.
      const udefColumns = new Set(table.udefColumns);

      const columnIndices: number[] = [];
      const filteredColumns: string[] = [];

      for (let i = 0; i < table.columns.length; i++) {
        const col = table.columns[i]!;
        if (!udefColumns.has(col)) {
          columnIndices.push(i);
          filteredColumns.push(col);
        }
      }

      const filteredData = table.rows.map((row) => {
        return columnIndices.map((index) => row.values[index]!);
      });

      return {
        tableName: table.physicalTableName,
        columns: filteredColumns,
        data: filteredData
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

      return {
        tableName: table.physicalTableName,
        columns: table.columns,
        keys: table.keys,
        deleteUnmatched: defaultDeleteUnmatched,
        nomatchAction: defaultNomatchAction,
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
  }

  private mapSpecRecursive(
    spec: EntityBatchMapperSpec<unknown>,
    entities: unknown[],
    operation: OperationMode,
    pathPrefix: string,
    ancestry: Set<string>
  ): { tables: Map<string, TableBatchPreview>; graph: EntityGraphNode[] } {
    const rows = entities.flatMap((entity) => spec.extractRows(entity));
    const baseColumns = columnsToNames(spec.columns);
    const rootResolved = resolveColumns(baseColumns, rows, spec.dynamicColumnPrefixes, spec.includeUdefColumns ?? false);
    const root = this.buildTable(
      spec.tableName,
      spec.physicalTableName ?? spec.tableName,
      rootResolved.columns,
      spec.keys ?? [],
      rows,
      operation,
      spec.tableKind ?? "built-in",
      baseColumns,
      rootResolved.udefColumns,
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
        const childBaseColumns = columnsToNames(child.columns);
        const childResolved = resolveColumns(childBaseColumns, childRows, child.dynamicColumnPrefixes, child.includeUdefColumns ?? false);
        // Honor forceUpsert: if child.forceUpsert is true, always use "upsert" operation
        const childOperation: OperationMode = child.forceUpsert ? "upsert" : operation;
        const childTable = this.buildTable(
          child.tableName,
          child.physicalTableName ?? child.tableName,
          childResolved.columns,
          child.keys ?? [],
          childRows,
          childOperation,
          child.tableKind ?? "built-in",
          childBaseColumns,
          childResolved.udefColumns,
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
    baseColumns: string[],
    udefColumns: string[],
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
      baseColumns,
      udefColumns,
      keys,
      rows: rows.map((row) => ({ values: projectRow(columns, row) }))
    };

    if (primaryKeyColumn) {
      batch.primaryKeyColumn = primaryKeyColumn;
    }

    return batch;
  }
}
