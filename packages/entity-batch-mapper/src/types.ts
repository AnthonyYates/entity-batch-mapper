export type OperationMode = "insert" | "upsert";
export type UpsertNomatchAction = "NoChange" | "ZeroColumns" | "DeleteRow";
export type TableKind = "built-in" | "extra" | "udef-small" | "udef-large";

export type ScalarValue = string | number | boolean | Date | null | undefined;

export interface TableRowPreview {
  values: string[];
  sourcePath?: string;
}

export interface TableBatchPreview {
  tableName: string;
  physicalTableName: string;
  sourceTableNames: string[];
  mode: OperationMode;
  tableKind: TableKind;
  primaryKeyColumn?: string;
  executionOrder: number;
  columns: string[];
  keys: string[];
  rows: TableRowPreview[];
}

export interface MassInsertPayload {
  tableName: string;
  columns: string[];
  data: string[][];
}

export interface MassUpsertPayload {
  tableName: string;
  columns: string[];
  keys: string[];
  deleteUnmatched: boolean;
  nomatchAction: UpsertNomatchAction;
  data: string[][];
}

export interface EntityGraphNode {
  entityType: string;
  tableName: string;
  physicalTableName: string;
  path: string;
  rowCount: number;
  childTables: string[];
}

export interface EntityBatchPreview {
  entityType: string;
  operation: OperationMode;
  tables: TableBatchPreview[];
  graph: EntityGraphNode[];
}

export interface ChildProjection<TEntity = unknown> {
  propertyName: Extract<keyof TEntity, string>;
  entityType: string;
  tableName: string;
  physicalTableName?: string;
  tableKind?: TableKind;
  primaryKeyColumn?: string;
  columns: string[];
  dynamicColumnPrefixes?: string[];
  keys?: string[];
  linkedEntityType?: string;
  extractEntities?: (value: unknown, entity: TEntity) => unknown[];
  extractRows: (value: unknown, entity: TEntity) => Record<string, unknown>[];
}

export interface EntityBatchMapperSpec<TEntity = unknown> {
  entityType: string;
  tableName: string;
  physicalTableName?: string;
  tableKind?: TableKind;
  primaryKeyColumn?: string;
  columns: string[];
  dynamicColumnPrefixes?: string[];
  keys?: string[];
  extractRows: (entity: TEntity) => Record<string, unknown>[];
  children?: ChildProjection<TEntity>[];
}

export interface UpsertPayloadOptions {
  deleteUnmatched?: boolean;
  nomatchAction?: UpsertNomatchAction;
}
