import type { ColumnDef } from "../../types.js";
import { auditTrailColumns } from "./common-columns.js";

export const saleColumns: ColumnDef[] = [
  { name: "sale_id", dataType: "int", description: "Sale ID (primary key)", nullable: false, source: "entity" },
  { name: "heading", dataType: "string", description: "Sale heading", nullable: true, source: "entity" },
  { name: "associate_id", dataType: "int", description: "Associate ID", nullable: true, source: "entity" },
  { name: "contact_id", dataType: "int", description: "Contact ID", nullable: true, source: "entity" },
  { name: "person_id", dataType: "int", description: "Person ID", nullable: true, source: "entity" },
  { name: "project_id", dataType: "int", description: "Project ID", nullable: true, source: "entity" },
  { name: "status", dataType: "int", description: "Sale status", nullable: true, source: "entity" },
  { name: "saledate", dataType: "datetime", description: "Sale date", nullable: true, source: "entity" },
  { name: "amount", dataType: "float", description: "Sale amount", nullable: true, source: "entity" },
  { name: "probability", dataType: "int", description: "Probability", nullable: true, source: "entity" },
  ...auditTrailColumns
];

export const saleUdefSmallColumns: ColumnDef[] = [
  { name: "sale_id", dataType: "int", description: "Sale ID (foreign key / owner key for UDEF)", nullable: false, source: "entity" }
];

export const saleUdefLargeColumns: ColumnDef[] = [
  { name: "sale_id", dataType: "int", description: "Sale ID (foreign key / owner key for UDEF)", nullable: false, source: "entity" }
];
