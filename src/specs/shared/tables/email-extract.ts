import type { ColumnDef } from "../../../types.js";

/**
 * Email extraction columns - subset of complete email table used in specs
 * This defines only the columns that entity specs extract to the email table
 * Complete schema available in email.ts for documentation
 */
export const emailExtractColumns: ColumnDef[] = [
  {
    name: "email_id",
    dataType: "int",
    description: "Email ID (primary key)",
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
    name: "email_address",
    dataType: "string",
    description: "Email address",
    nullable: false,
    maxLength: 239,
    source: "entity"
  }
];
