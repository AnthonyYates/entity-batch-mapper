import type { ColumnDef } from "../../../types.js";

/**
 * Business table - complete schema
 * Stores business/industry category reference data
 * Source: SuperOffice80_Tables/Business.cs
 */
export const businessColumns: ColumnDef[] = [
  {
    name: "business_id",
    dataType: "int",
    description: "Business ID (primary key)",
    nullable: false,
    source: "entity"
  },
  {
    name: "name",
    dataType: "string",
    description: "Business category name",
    nullable: false,
    maxLength: 239,
    source: "entity"
  },
  {
    name: "rank",
    dataType: "int",
    description: "Rank/priority",
    nullable: true,
    source: "entity"
  },
  {
    name: "tooltip",
    dataType: "string",
    description: "Tooltip text",
    nullable: true,
    maxLength: 254,
    source: "entity"
  },
  {
    name: "deleted",
    dataType: "int",
    description: "Deletion status",
    nullable: true,
    source: "entity"
  },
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
