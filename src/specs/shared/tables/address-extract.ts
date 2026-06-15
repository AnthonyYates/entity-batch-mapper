import type { ColumnDef } from "../../../types.js";

/**
 * Address extraction columns - subset of complete address table used in specs
 * This defines only the columns that entity specs extract to the address table
 * Complete schema available in address.ts for documentation
 */
export const addressExtractColumns: ColumnDef[] = [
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
