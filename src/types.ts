export type OperationMode = "insert" | "upsert";
export type UpsertNomatchAction = "NoChange" | "ZeroColumns" | "DeleteRow";
export type TableKind = "built-in" | "extra";
export type ColumnDataType = "string" | "int" | "float" | "bool" | "date" | "datetime" | "json" | "unknown";

export type ScalarValue = string | number | boolean | Date | null | undefined;

export interface ColumnDef {
  name: string;
  dataType?: ColumnDataType;
  description?: string;
  nullable?: boolean;
  maxLength?: number;
  source?: "entity" | "customFields" | "child" | "system";
  dynamicPrefix?: string;
}

export type ColumnInput = string | ColumnDef;

export function isColumnDef(col: ColumnInput): col is ColumnDef {
  return typeof col === "object" && col !== null && "name" in col;
}

export function columnsToNames(cols: ColumnInput[]): string[] {
  return cols.map((col) => (isColumnDef(col) ? col.name : col));
}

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
  /** Columns declared by the spec (always emitted). */
  baseColumns: string[];
  /** Resolved user-defined-field columns; excluded from insert payloads. */
  udefColumns: string[];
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
  columns: ColumnInput[];
  dynamicColumnPrefixes?: string[];
  keys?: string[];
  linkedEntityType?: string;
  extractEntities?: (value: unknown, entity: TEntity) => unknown[];
  extractRows: (value: unknown, entity: TEntity) => Record<string, unknown>[];
  forceUpsert?: boolean;
  /**
   * When true, any non-base column discovered in the rows that does not match a
   * `dynamicColumnPrefixes` entry is treated as a user-defined-field column.
   * UDEF columns are emitted on upsert payloads and excluded from insert payloads.
   */
  includeUdefColumns?: boolean;
  ownerKeyColumn?: string;
}

export interface EntityBatchMapperSpec<TEntity = unknown> {
  entityType: string;
  tableName: string;
  physicalTableName?: string;
  tableKind?: TableKind;
  primaryKeyColumn?: string;
  columns: ColumnInput[];
  dynamicColumnPrefixes?: string[];
  /**
   * When true, any non-base column discovered in the rows that does not match a
   * `dynamicColumnPrefixes` entry is treated as a user-defined-field column.
   * UDEF columns are emitted on upsert payloads and excluded from insert payloads.
   */
  includeUdefColumns?: boolean;
  keys?: string[];
  extractRows: (entity: TEntity) => Record<string, unknown>[];
  children?: ChildProjection<TEntity>[];
  forceUpsert?: boolean;
}

export interface UpsertPayloadOptions {
  deleteUnmatched?: boolean;
  nomatchAction?: UpsertNomatchAction;
}
