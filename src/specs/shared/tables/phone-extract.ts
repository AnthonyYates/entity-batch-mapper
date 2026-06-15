import type { ColumnDef } from "../../../types.js";

/**
 * Phone extraction columns - subset of complete phone table used in specs
 * This defines only the columns that entity specs extract to the phone table
 * Complete schema available in phone.ts for documentation
 */
export const phoneExtractColumns: ColumnDef[] = [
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
    description: "Phone type index",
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
  }
];
