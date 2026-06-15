import type { ColumnDef } from "../../types.js";
import { auditTrailColumns } from "./common-columns.js";

/**
 * Person table schema - all fields
 * Extracted from SuperOffice80_Tables/Person.cs
 */
export const personColumns: ColumnDef[] = [
  {
    name: "person_id",
    dataType: "int",
    description: "Person ID (primary key)",
    nullable: false,
    source: "entity"
  },
  {
    name: "contact_id",
    dataType: "int",
    description: "Owning contact ID",
    nullable: false,
    source: "entity"
  },
  {
    name: "rank",
    dataType: "int",
    description: "Display sort sequence for default sort order",
    nullable: false,
    source: "entity"
  },
  {
    name: "lastname",
    dataType: "string",
    description: "Last name",
    nullable: true,
    maxLength: 99,
    source: "entity"
  },
  {
    name: "firstname",
    dataType: "string",
    description: "First name",
    nullable: false,
    maxLength: 99,
    source: "entity"
  },
  {
    name: "mrmrs",
    dataType: "string",
    description: "Sex title, e.g. Mrs",
    nullable: true,
    maxLength: 239,
    source: "entity"
  },
  {
    name: "title",
    dataType: "string",
    description: "Title",
    nullable: true,
    maxLength: 239,
    source: "entity"
  },
  {
    name: "text_id",
    dataType: "int",
    description: "Info tab text reference",
    nullable: true,
    source: "entity"
  },
  {
    name: "position_idx",
    dataType: "int",
    description: "Link to Position list",
    nullable: true,
    source: "entity"
  },
  {
    name: "year_of_birth",
    dataType: "int",
    description: "Birth year (4 digit), 0 if not specified",
    nullable: true,
    source: "entity"
  },
  {
    name: "month_of_birth",
    dataType: "int",
    description: "Birth month (1-12), 0 if not specified",
    nullable: true,
    source: "entity"
  },
  {
    name: "day_of_birth",
    dataType: "int",
    description: "Birth day of month, 0 if not specified",
    nullable: true,
    source: "entity"
  },
  {
    name: "phone_present",
    dataType: "int",
    description: "Flag to show there are phone registrations",
    nullable: true,
    source: "entity"
  },
  {
    name: "userdef_id",
    dataType: "int",
    description: "User defined table record 1",
    nullable: true,
    source: "entity"
  },
  ...auditTrailColumns,
  {
    name: "person_number",
    dataType: "string",
    description: "Alphanumeric user field",
    nullable: true,
    maxLength: 49,
    source: "entity"
  },
  {
    name: "kanalname",
    dataType: "string",
    description: "Kana last name (Japanese)",
    nullable: true,
    maxLength: 99,
    source: "entity"
  },
  {
    name: "kanafname",
    dataType: "string",
    description: "Kana first name (Japanese)",
    nullable: true,
    maxLength: 99,
    source: "entity"
  },
  {
    name: "post1",
    dataType: "string",
    description: "Postal address line 1 (Japanese)",
    nullable: true,
    maxLength: 99,
    source: "entity"
  },
  {
    name: "post2",
    dataType: "string",
    description: "Postal address line 2 (Japanese)",
    nullable: true,
    maxLength: 99,
    source: "entity"
  },
  {
    name: "post3",
    dataType: "string",
    description: "Postal address line 3 (Japanese)",
    nullable: true,
    maxLength: 99,
    source: "entity"
  },
  {
    name: "usepersonaddress",
    dataType: "int",
    description: "Use person address for mailing",
    nullable: true,
    source: "entity"
  },
  {
    name: "middleName",
    dataType: "string",
    description: "Middle name",
    nullable: true,
    maxLength: 99,
    source: "entity"
  },
  {
    name: "source",
    dataType: "int",
    description: "How this person was acquired",
    nullable: true,
    source: "entity"
  },
  {
    name: "nomailing",
    dataType: "bool",
    description: "Do not send direct mail",
    nullable: true,
    source: "entity"
  },
  {
    name: "country_id",
    dataType: "int",
    description: "Country",
    nullable: false,
    source: "entity"
  },
  {
    name: "userdef2_id",
    dataType: "int",
    description: "User defined table record 2",
    nullable: true,
    source: "entity"
  },
  {
    name: "retired",
    dataType: "int",
    description: "Retired status",
    nullable: true,
    source: "entity"
  },
  {
    name: "activeInterests",
    dataType: "int",
    description: "Count of active interests",
    nullable: true,
    source: "entity"
  },
  {
    name: "associate_id",
    dataType: "int",
    description: "Primary associate",
    nullable: true,
    source: "entity"
  },
  {
    name: "group_id",
    dataType: "int",
    description: "Group id mirror",
    nullable: true,
    source: "entity"
  },
  {
    name: "salutation",
    dataType: "string",
    description: "Academic title",
    nullable: true,
    maxLength: 239,
    source: "entity"
  },
  {
    name: "department",
    dataType: "string",
    description: "Internal department",
    nullable: true,
    maxLength: 254,
    source: "entity"
  },
  {
    name: "initials",
    dataType: "string",
    description: "Formal initials",
    nullable: true,
    maxLength: 63,
    source: "entity"
  },
  {
    name: "gender",
    dataType: "int",
    description: "Gender enum",
    nullable: true,
    source: "entity"
  },
  {
    name: "business_idx",
    dataType: "int",
    description: "Business index",
    nullable: false,
    source: "entity"
  },
  {
    name: "category_idx",
    dataType: "int",
    description: "Category index",
    nullable: false,
    source: "entity"
  },
  {
    name: "tzLocationId",
    dataType: "int",
    description: "Default timezone location",
    nullable: true,
    source: "entity"
  },
  {
    name: "sentInfo",
    dataType: "int",
    description: "Username/password info has been sent",
    nullable: true,
    source: "entity"
  },
  {
    name: "showContactTickets",
    dataType: "int",
    description: "Show company tickets to this person",
    nullable: true,
    source: "entity"
  },
  {
    name: "ticketPriorityId",
    dataType: "int",
    description: "Default ticket priority",
    nullable: true,
    source: "entity"
  },
  {
    name: "supportLanguageId",
    dataType: "int",
    description: "Support language",
    nullable: true,
    source: "entity"
  },
  {
    name: "supportAssociateId",
    dataType: "int",
    description: "Support associate",
    nullable: true,
    source: "entity"
  },
  {
    name: "dbi_agent_id",
    dataType: "int",
    description: "Integration agent",
    nullable: true,
    source: "entity"
  },
  {
    name: "dbi_key",
    dataType: "string",
    description: "Primary key in external datasource",
    nullable: true,
    maxLength: 255,
    source: "entity"
  },
  {
    name: "dbi_last_syncronized",
    dataType: "datetime",
    description: "Last external synchronization",
    nullable: true,
    source: "entity"
  },
  {
    name: "dbi_last_modified",
    dataType: "datetime",
    description: "Last modification timestamp",
    nullable: true,
    source: "entity"
  },
  {
    name: "blockEmarketing",
    dataType: "bool",
    description: "Do not send e-marketing materials",
    nullable: true,
    source: "entity"
  },
  {
    name: "activeErpLinks",
    dataType: "int",
    description: "Count of ERP sync links",
    nullable: true,
    source: "entity"
  }
];

export const personUdefSmallColumns: ColumnDef[] = [
  {
    name: "person_id",
    dataType: "int",
    description: "Person ID (foreign key / owner key for UDEF)",
    nullable: false,
    source: "entity"
  }
];

/**
 * Person UDEF large table columns
 */
export const personUdefLargeColumns: ColumnDef[] = [
  {
    name: "person_id",
    dataType: "int",
    description: "Person ID (foreign key / owner key for UDEF)",
    nullable: false,
    source: "entity"
  }
];
