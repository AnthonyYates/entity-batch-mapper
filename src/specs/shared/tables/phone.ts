import type { ColumnDef } from "../../../types.js";

/**
 * Phone table - complete schema
 * Stores phone numbers and fax numbers associated with contacts and persons
 * Source: SuperOffice80_Tables/Phone.cs
 */
export const phoneColumns: ColumnDef[] = [
  {
    name: "phone_id",
    dataType: "int",
    description: "Phone ID (primary key)",
    nullable: false,
    source: "entity"
  },
  {
    name: "owner_id",
    dataType: "int",
    description: "Owner ID (contact or person)",
    nullable: false,
    source: "entity"
  },
  {
    name: "ptype_idx",
    dataType: "int",
    description: "Phone type index (enum: Mobile, Direct, Main, Private, Fax, etc.)",
    nullable: false,
    source: "entity"
  },
  {
    name: "phone",
    dataType: "string",
    description: "Phone number",
    nullable: false,
    maxLength: 239,
    source: "entity"
  },
  {
    name: "rank",
    dataType: "int",
    description: "Rank/priority of this phone number",
    nullable: true,
    source: "entity"
  },
  {
    name: "description",
    dataType: "string",
    description: "Phone description",
    nullable: true,
    maxLength: 99,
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
    name: "validFrom",
    dataType: "datetime",
    description: "Valid from date",
    nullable: true,
    source: "entity"
  },
  {
    name: "validTo",
    dataType: "datetime",
    description: "Valid to date",
    nullable: true,
    source: "entity"
  },
  {
    name: "searchPhoneNumber",
    dataType: "string",
    description: "Searchable phone number (normalized)",
    nullable: true,
    maxLength: 239,
    source: "entity"
  }
];
