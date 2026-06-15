import type { ColumnDef } from "../../types.js";
import { auditTrailColumns } from "./common-columns.js";

export const projectColumns: ColumnDef[] = [
  { name: "project_id", dataType: "int", description: "Project ID (primary key)", nullable: false, source: "entity" },
  { name: "name", dataType: "string", description: "Project name", nullable: true, source: "entity" },
  { name: "project_number", dataType: "string", description: "Project number", nullable: true, source: "entity" },
  { name: "associate_id", dataType: "int", description: "Associate ID", nullable: true, source: "entity" },
  { name: "status_id", dataType: "int", description: "Status ID", nullable: true, source: "entity" },
  { name: "type_id", dataType: "int", description: "Type ID", nullable: true, source: "entity" },
  { name: "completed", dataType: "int", description: "Completion state", nullable: true, source: "entity" },
  ...auditTrailColumns
];

export const projectUdefSmallColumns: ColumnDef[] = [
  { name: "project_id", dataType: "int", description: "Project ID (foreign key / owner key for UDEF)", nullable: false, source: "entity" }
];

export const projectUdefLargeColumns: ColumnDef[] = [
  { name: "project_id", dataType: "int", description: "Project ID (foreign key / owner key for UDEF)", nullable: false, source: "entity" }
];

export const projectUrlColumns: ColumnDef[] = [
  { name: "project_id", dataType: "int", description: "Project ID (foreign key)", nullable: false, source: "child" },
  { name: "url_address", dataType: "string", description: "Project URL", nullable: false, source: "child" },
  { name: "description", dataType: "string", description: "URL description", nullable: true, source: "child" }
];
