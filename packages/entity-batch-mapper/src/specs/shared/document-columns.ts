import type { ColumnDef } from "../../types.js";
import { auditTrailColumns } from "./common-columns.js";

export const documentColumns: ColumnDef[] = [
  { name: "document_id", dataType: "int", description: "Document ID (primary key)", nullable: false, source: "entity" },
  { name: "header", dataType: "string", description: "Document header", nullable: true, source: "entity" },
  { name: "name", dataType: "string", description: "Document name", nullable: true, source: "entity" },
  { name: "associate_id", dataType: "int", description: "Associate ID", nullable: true, source: "entity" },
  { name: "contact_id", dataType: "int", description: "Contact ID", nullable: true, source: "entity" },
  { name: "person_id", dataType: "int", description: "Person ID", nullable: true, source: "entity" },
  { name: "project_id", dataType: "int", description: "Project ID", nullable: true, source: "entity" },
  { name: "sale_id", dataType: "int", description: "Sale ID", nullable: true, source: "entity" },
  { name: "date", dataType: "datetime", description: "Document date", nullable: true, source: "entity" },
  { name: "completed", dataType: "int", description: "Completion state", nullable: true, source: "entity" },
  ...auditTrailColumns
];

export const documentUdefSmallColumns: ColumnDef[] = [
  { name: "document_id", dataType: "int", description: "Document ID (foreign key / owner key for UDEF)", nullable: false, source: "entity" }
];

export const documentUdefLargeColumns: ColumnDef[] = [
  { name: "document_id", dataType: "int", description: "Document ID (foreign key / owner key for UDEF)", nullable: false, source: "entity" }
];
