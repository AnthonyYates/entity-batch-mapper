import type { ColumnDef } from "../../../types.js";

/**
 * URL table - complete schema
 * Stores web addresses (URLs) associated with contacts, persons, and projects
 * Source: SuperOffice80_Tables/URL.cs
 */
export const urlColumns: ColumnDef[] = [
  {
    name: "url_id",
    dataType: "int",
    description: "URL ID (primary key)",
    nullable: false,
    source: "entity"
  },
  {
    name: "contact_id",
    dataType: "int",
    description: "Contact ID (foreign key, optional)",
    nullable: true,
    source: "entity"
  },
  {
    name: "person_id",
    dataType: "int",
    description: "Person ID (foreign key, optional)",
    nullable: true,
    source: "entity"
  },
  {
    name: "project_id",
    dataType: "int",
    description: "Project ID (foreign key, optional)",
    nullable: true,
    source: "entity"
  },
  {
    name: "reserved_id1",
    dataType: "int",
    description: "Reserved ID field 1 (optional)",
    nullable: true,
    source: "entity"
  },
  {
    name: "reserved_id2",
    dataType: "int",
    description: "Reserved ID field 2 (optional)",
    nullable: true,
    source: "entity"
  },
  {
    name: "type",
    dataType: "int",
    description: "URL type (enum: Homepage, FTP, Profile, etc.)",
    nullable: false,
    source: "entity"
  },
  {
    name: "description",
    dataType: "string",
    description: "URL description",
    nullable: false,
    maxLength: 254,
    source: "entity"
  },
  {
    name: "url_address",
    dataType: "string",
    description: "URL address",
    nullable: false,
    maxLength: 1023,
    source: "entity"
  },
  {
    name: "rank",
    dataType: "int",
    description: "Rank/priority of this URL",
    nullable: false,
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
