import type { ColumnDef } from "../../types.js";
import { auditTrailColumns } from "./common-columns.js";

export const ticketColumns: ColumnDef[] = [
  { name: "ticket_id", dataType: "int", description: "Ticket ID (primary key)", nullable: false, source: "entity" },
  { name: "title", dataType: "string", description: "Ticket title", nullable: true, source: "entity" },
  { name: "owned_by", dataType: "int", description: "Owner associate ID", nullable: true, source: "entity" },
  { name: "person_id", dataType: "int", description: "Primary person ID", nullable: true, source: "entity" },
  { name: "category_id", dataType: "int", description: "Category ID", nullable: true, source: "entity" },
  { name: "priority_id", dataType: "int", description: "Priority ID", nullable: true, source: "entity" },
  { name: "status_id", dataType: "int", description: "Status ID", nullable: true, source: "entity" },
  { name: "base_status", dataType: "int", description: "Base status", nullable: true, source: "entity" },
  { name: "origin", dataType: "int", description: "Ticket origin", nullable: true, source: "entity" },
  { name: "deadline", dataType: "datetime", description: "Deadline", nullable: true, source: "entity" },
  ...auditTrailColumns
];

export const ticketPersonColumns: ColumnDef[] = [
  { name: "ticket_id", dataType: "int", description: "Ticket ID", nullable: false, source: "child" },
  { name: "person_id", dataType: "int", description: "Person ID", nullable: false, source: "child" }
];
