import type { ColumnDef } from "../../types.js";
import { auditTrailColumns } from "./common-columns.js";

/**
 * Contact table schema - all fields
 * Extracted from SuperOffice80_Tables/Contact.cs
 * Single source of truth for contact columns (no split between base and extended)
 */
export const contactColumns: ColumnDef[] = [
  {
    name: "contact_id",
    dataType: "int",
    description: "Contact ID (primary key)",
    nullable: false,
    source: "entity"
  },
  {
    name: "name",
    dataType: "string",
    description: "Contact name",
    nullable: false,
    maxLength: 219,
    source: "entity"
  },
  {
    name: "kananame",
    dataType: "string",
    description: "Contact kana name (Japanese)",
    nullable: true,
    maxLength: 219,
    source: "entity"
  },
  {
    name: "department",
    dataType: "string",
    description: "Department",
    nullable: true,
    maxLength: 219,
    source: "entity"
  },
  {
    name: "number1",
    dataType: "string",
    description: "Alphanumeric user field 1",
    nullable: true,
    maxLength: 49,
    source: "entity"
  },
  {
    name: "number2",
    dataType: "string",
    description: "Alphanumeric user field 2",
    nullable: true,
    maxLength: 49,
    source: "entity"
  },
  {
    name: "associate_id",
    dataType: "int",
    description: "Our contact (foreign key to associate)",
    nullable: true,
    source: "entity"
  },
  {
    name: "country_id",
    dataType: "int",
    description: "Foreign key to country table",
    nullable: false,
    source: "entity"
  },
  {
    name: "business_idx",
    dataType: "int",
    description: "Link to Business category",
    nullable: false,
    source: "entity"
  },
  {
    name: "category_idx",
    dataType: "int",
    description: "Link to Category",
    nullable: false,
    source: "entity"
  },
  {
    name: "xstop",
    dataType: "bool",
    description: "STOP flag",
    nullable: true,
    source: "entity"
  },
  {
    name: "nomailing",
    dataType: "bool",
    description: "No mailings flag",
    nullable: true,
    source: "entity"
  },
  ...auditTrailColumns,
  {
    name: "orgNr",
    dataType: "string",
    description: "VAT number or similar",
    nullable: true,
    maxLength: 49,
    source: "entity"
  },
  {
    name: "source",
    dataType: "int",
    description: "How we acquired this contact",
    nullable: true,
    source: "entity"
  },
  {
    name: "deleted",
    dataType: "bool",
    description: "If nonzero, contact is deleted",
    nullable: true,
    source: "entity"
  }
];

/**
 * Contact UDEF small table columns
 * For custom user-defined fields on contact entity
 */
export const contactUdefSmallColumns: ColumnDef[] = [
  {
    name: "contact_id",
    dataType: "int",
    description: "Contact ID (foreign key / owner key for UDEF)",
    nullable: false,
    source: "entity"
  }
];

/**
 * Contact UDEF large table columns
 * For large custom user-defined fields on contact entity
 */
export const contactUdefLargeColumns: ColumnDef[] = [
  {
    name: "contact_id",
    dataType: "int",
    description: "Contact ID (foreign key / owner key for UDEF)",
    nullable: false,
    source: "entity"
  }
];
