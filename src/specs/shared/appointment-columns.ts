import type { ColumnDef } from "../../types.js";
import { auditTrailColumns } from "./common-columns.js";

export const appointmentColumns: ColumnDef[] = [
  { name: "appointment_id", dataType: "int", description: "Appointment ID (primary key)", nullable: false, source: "entity" },
  { name: "title", dataType: "string", description: "Appointment title", nullable: true, source: "entity" },
  { name: "associate_id", dataType: "int", description: "Associate ID", nullable: true, source: "entity" },
  { name: "contact_id", dataType: "int", description: "Contact ID", nullable: true, source: "entity" },
  { name: "person_id", dataType: "int", description: "Person ID", nullable: true, source: "entity" },
  { name: "project_id", dataType: "int", description: "Project ID", nullable: true, source: "entity" },
  { name: "start_date", dataType: "datetime", description: "Start date/time", nullable: true, source: "entity" },
  { name: "end_date", dataType: "datetime", description: "End date/time", nullable: true, source: "entity" },
  { name: "completed", dataType: "int", description: "Completion state", nullable: true, source: "entity" },
  ...auditTrailColumns
];

export const appointmentUdefSmallColumns: ColumnDef[] = [
  { name: "appointment_id", dataType: "int", description: "Appointment ID (foreign key / owner key for UDEF)", nullable: false, source: "entity" }
];

export const appointmentUdefLargeColumns: ColumnDef[] = [
  { name: "appointment_id", dataType: "int", description: "Appointment ID (foreign key / owner key for UDEF)", nullable: false, source: "entity" }
];
