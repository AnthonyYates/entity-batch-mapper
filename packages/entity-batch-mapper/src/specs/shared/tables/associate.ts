import type { ColumnDef } from "../../../types.js";

/**
 * Associate table - complete schema
 * Stores SuperOffice associate (user) information
 * Source: SuperOffice80_Tables/Associate.cs
 */
export const associateColumns: ColumnDef[] = [
  {
    name: "associate_id",
    dataType: "int",
    description: "Associate ID (primary key)",
    nullable: false,
    source: "entity"
  },
  {
    name: "name",
    dataType: "string",
    description: "Associate name (user login)",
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
    name: "group_idx",
    dataType: "int",
    description: "User group ID (foreign key to UserGroup)",
    nullable: false,
    source: "entity"
  },
  {
    name: "lastlogin",
    dataType: "datetime",
    description: "Last login date",
    nullable: false,
    source: "entity"
  },
  {
    name: "lastlogout",
    dataType: "datetime",
    description: "Last logout date",
    nullable: false,
    source: "entity"
  },
  {
    name: "person_id",
    dataType: "int",
    description: "Person ID (foreign key to person)",
    nullable: false,
    source: "entity"
  },
  {
    name: "checklistlimit",
    dataType: "datetime",
    description: "Checklist limit date",
    nullable: false,
    source: "entity"
  },
  {
    name: "type",
    dataType: "string",
    description: "Associate type (enum: InternalAssociate, ExternalAssociate, Resource, etc.)",
    nullable: true,
    source: "entity"
  },
  {
    name: "userFlags",
    dataType: "string",
    description: "User flags",
    nullable: true,
    maxLength: 127,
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
    name: "isLocation",
    dataType: "bool",
    description: "Is this a location associate",
    nullable: true,
    source: "entity"
  },
  {
    name: "tzLocationId",
    dataType: "int",
    description: "Timezone location ID (foreign key to TZLocation)",
    nullable: true,
    source: "entity"
  },
  {
    name: "locationAddress",
    dataType: "string",
    description: "Location address",
    nullable: true,
    maxLength: 239,
    source: "entity"
  },
  {
    name: "ejuserId",
    dataType: "int",
    description: "EJ user ID (foreign key to ejuser)",
    nullable: true,
    source: "entity"
  },
  {
    name: "encryptedCheck",
    dataType: "string",
    description: "Encrypted check value",
    nullable: false,
    maxLength: 254,
    source: "entity"
  },
  {
    name: "userName",
    dataType: "string",
    description: "User name",
    nullable: true,
    maxLength: 254,
    source: "entity"
  },
  {
    name: "waiting_for_approval",
    dataType: "bool",
    description: "Waiting for approval",
    nullable: false,
    source: "entity"
  }
];
