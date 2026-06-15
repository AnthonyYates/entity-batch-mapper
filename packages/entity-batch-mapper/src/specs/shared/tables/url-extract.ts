import type { ColumnDef } from "../../../types.js";

/**
 * URL extraction columns - subset of complete URL table used in specs
 * This defines only the columns that entity specs extract to the URL table
 * Complete schema available in url.ts for documentation
 */
export const urlExtractColumns: ColumnDef[] = [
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
    name: "url_address",
    dataType: "string",
    description: "URL address",
    nullable: false,
    maxLength: 1023,
    source: "entity"
  }
];
