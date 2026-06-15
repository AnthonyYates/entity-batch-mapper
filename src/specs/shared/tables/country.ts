import type { ColumnDef } from "../../../types.js";

/**
 * Country table - complete schema
 * Stores country reference data
 * Source: SuperOffice80_Tables/Country.cs
 */
export const countryColumns: ColumnDef[] = [
  {
    name: "country_id",
    dataType: "int",
    description: "Country ID (primary key)",
    nullable: false,
    source: "entity"
  },
  {
    name: "name",
    dataType: "string",
    description: "Country name",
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
    name: "english_name",
    dataType: "string",
    description: "English name of country",
    nullable: true,
    maxLength: 39,
    source: "entity"
  },
  {
    name: "zip_prefix",
    dataType: "string",
    description: "ZIP code prefix",
    nullable: true,
    maxLength: 5,
    source: "entity"
  },
  {
    name: "flagres_id",
    dataType: "int",
    description: "Flag resource ID",
    nullable: true,
    source: "entity"
  },
  {
    name: "addressLayout",
    dataType: "int",
    description: "Address layout ID",
    nullable: false,
    source: "entity"
  },
  {
    name: "addressLayoutDomestic",
    dataType: "int",
    description: "Domestic address layout ID",
    nullable: false,
    source: "entity"
  },
  {
    name: "addressLayoutForeign",
    dataType: "int",
    description: "Foreign address layout ID",
    nullable: false,
    source: "entity"
  },
  {
    name: "currency_id",
    dataType: "int",
    description: "Currency ID (foreign key to Currency)",
    nullable: true,
    source: "entity"
  },
  {
    name: "orgNrText",
    dataType: "string",
    description: "Organization number text",
    nullable: true,
    maxLength: 254,
    source: "entity"
  },
  {
    name: "domainName",
    dataType: "string",
    description: "Domain name",
    nullable: true,
    maxLength: 9,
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
    name: "defaultLcid",
    dataType: "int",
    description: "Default locale ID",
    nullable: true,
    source: "entity"
  },
  {
    name: "dialInPrefix",
    dataType: "string",
    description: "Dial-in prefix",
    nullable: true,
    maxLength: 31,
    source: "entity"
  },
  {
    name: "dialOutPrefix",
    dataType: "string",
    description: "Dial-out prefix",
    nullable: true,
    maxLength: 31,
    source: "entity"
  },
  {
    name: "interAreaPrefix",
    dataType: "string",
    description: "Inter-area prefix",
    nullable: true,
    maxLength: 31,
    source: "entity"
  },
  {
    name: "customPhoneDesc",
    dataType: "string",
    description: "Custom phone description",
    nullable: true,
    maxLength: 254,
    source: "entity"
  },
  {
    name: "phonePartOfNA",
    dataType: "bool",
    description: "Phone part of North America",
    nullable: true,
    source: "entity"
  },
  {
    name: "isBuiltIn",
    dataType: "bool",
    description: "Is built-in country",
    nullable: true,
    source: "entity"
  },
  {
    name: "isoNumber",
    dataType: "int",
    description: "ISO number",
    nullable: true,
    source: "entity"
  },
  {
    name: "abbrev3",
    dataType: "string",
    description: "3-letter ISO abbreviation",
    nullable: true,
    maxLength: 3,
    source: "entity"
  },
  {
    name: "abbrev2",
    dataType: "string",
    description: "2-letter ISO abbreviation",
    nullable: true,
    maxLength: 2,
    source: "entity"
  },
  {
    name: "tzLocationId",
    dataType: "int",
    description: "Timezone location ID (foreign key to TZLocation)",
    nullable: true,
    source: "entity"
  }
];
