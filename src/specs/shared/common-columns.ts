import type { ColumnDef } from "../../types.js";

/**
 * Common system-level audit trail fields shared by many entities.
 */
export const auditTrailColumns: ColumnDef[] = [
  {
    name: "registered",
    dataType: "datetime",
    description: "Date registered (UTC)",
    nullable: false,
    source: "entity"
  },
  {
    name: "registered_associate_id",
    dataType: "int",
    description: "Registered by (foreign key to associate)",
    nullable: false,
    source: "entity"
  },
  {
    name: "updated",
    dataType: "datetime",
    description: "Date last updated (UTC)",
    nullable: false,
    source: "entity"
  },
  {
    name: "updated_associate_id",
    dataType: "int",
    description: "Last updated by (foreign key to associate)",
    nullable: false,
    source: "entity"
  },
  {
    name: "updatedCount",
    dataType: "int",
    description: "Number of updates",
    nullable: false,
    source: "entity"
  }
];
