import type { ColumnDef } from "../../../types.js";

/**
 * Address table - complete schema
 * Stores structured address information (street, postal, etc.)
 * Associated with contacts, persons, and other entities
 * Source: SuperOffice80_Tables/Address.cs
 */
export const addressColumns: ColumnDef[] = [
  {
    name: "address_id",
    dataType: "int",
    description: "Address ID (primary key)",
    nullable: false,
    source: "entity"
  },
  {
    name: "owner_id",
    dataType: "int",
    description: "Owner ID (contact, person, or other entity)",
    nullable: false,
    source: "entity"
  },
  {
    name: "atype_idx",
    dataType: "int",
    description: "Address type index (enum: Street=1, Postal=16387, etc.)",
    nullable: false,
    source: "entity"
  },
  {
    name: "zipcode",
    dataType: "string",
    description: "Postal code",
    nullable: false,
    maxLength: 11,
    source: "entity"
  },
  {
    name: "city",
    dataType: "string",
    description: "City",
    nullable: true,
    maxLength: 79,
    source: "entity"
  },
  {
    name: "state",
    dataType: "string",
    description: "State or province",
    nullable: true,
    maxLength: 5,
    source: "entity"
  },
  {
    name: "county",
    dataType: "string",
    description: "County",
    nullable: true,
    maxLength: 29,
    source: "entity"
  },
  {
    name: "address1",
    dataType: "string",
    description: "Address line 1",
    nullable: true,
    maxLength: 79,
    source: "entity"
  },
  {
    name: "address2",
    dataType: "string",
    description: "Address line 2",
    nullable: true,
    maxLength: 79,
    source: "entity"
  },
  {
    name: "address3",
    dataType: "string",
    description: "Address line 3",
    nullable: true,
    maxLength: 79,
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
    name: "wgs84latitude",
    dataType: "float",
    description: "WGS84 latitude coordinate",
    nullable: true,
    source: "entity"
  },
  {
    name: "wgs84longitude",
    dataType: "float",
    description: "WGS84 longitude coordinate",
    nullable: true,
    source: "entity"
  }
];
