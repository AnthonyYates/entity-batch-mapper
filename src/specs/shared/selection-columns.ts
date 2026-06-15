import type { ColumnDef } from "../../types.js";
import { auditTrailColumns } from "./common-columns.js";

export const selectionColumns: ColumnDef[] = [
  { name: "selection_id", dataType: "int", description: "Selection ID (primary key)", nullable: false, source: "entity" },
  { name: "name", dataType: "string", description: "Selection name", nullable: true, source: "entity" },
  { name: "associate_id", dataType: "int", description: "Associate ID", nullable: true, source: "entity" },
  { name: "selection_type", dataType: "int", description: "Selection type", nullable: true, source: "entity" },
  { name: "target_table_number", dataType: "int", description: "Target table number", nullable: true, source: "entity" },
  { name: "target_table_name", dataType: "string", description: "Target table name", nullable: true, source: "entity" },
  { name: "completed", dataType: "int", description: "Completion state", nullable: true, source: "entity" },
  ...auditTrailColumns
];
