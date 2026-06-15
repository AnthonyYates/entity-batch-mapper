import type { ColumnDef } from "../../../types.js";

/**
 * Category table - complete schema
 * Stores contact/sale category reference data
 * Source: SuperOffice80_Tables/Category.cs
 */
export const categoryColumns: ColumnDef[] = [
  {
    name: "Category_id",
    dataType: "int",
    description: "Category ID (primary key)",
    nullable: false,
    source: "entity"
  },
  {
    name: "name",
    dataType: "string",
    description: "Category name",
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
  },
  {
    name: "CategoryFamily_id",
    dataType: "int",
    description: "Category family ID (foreign key to CategoryFamily)",
    nullable: true,
    source: "entity"
  },
  {
    name: "category_group",
    dataType: "string",
    description: "Category group (enum: CategoryGroup)",
    nullable: true,
    source: "entity"
  },
  {
    name: "enable_lead_status",
    dataType: "bool",
    description: "Enable lead status for this category",
    nullable: true,
    source: "entity"
  }
];
