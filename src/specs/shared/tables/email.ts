import type { ColumnDef } from "../../../types.js";

/**
 * Email table - complete schema
 * Stores email addresses associated with contacts, persons, and projects
 * Source: SuperOffice80_Tables/Email.cs
 */
export const emailColumns: ColumnDef[] = [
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
    name: "project_id",
    dataType: "int",
    description: "Project ID (foreign key, optional)",
    nullable: true,
    source: "entity"
  },
  {
    name: "reserved_id1",
    dataType: "int",
    description: "Reserved ID field 1 (optional)",
    nullable: true,
    source: "entity"
  },
  {
    name: "reserved_id2",
    dataType: "int",
    description: "Reserved ID field 2 (optional)",
    nullable: true,
    source: "entity"
  },
  {
    name: "protocol",
    dataType: "string",
    description: "Email protocol (e.g., SMTP, POP3)",
    nullable: true,
    maxLength: 11,
    source: "entity"
  },
  {
    name: "type",
    dataType: "string",
    description: "Email type (enum: Personal, Shared, etc.)",
    nullable: false,
    source: "entity"
  },
  {
    name: "description",
    dataType: "string",
    description: "Email description",
    nullable: false,
    maxLength: 254,
    source: "entity"
  },
  {
    name: "email_address",
    dataType: "string",
    description: "Email address",
    nullable: false,
    maxLength: 239,
    source: "entity"
  },
  {
    name: "rank",
    dataType: "int",
    description: "Rank/priority of this email",
    nullable: false,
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
    name: "bounceCount",
    dataType: "int",
    description: "Number of bounces",
    nullable: true,
    source: "entity"
  },
  {
    name: "lastBounce",
    dataType: "datetime",
    description: "Date of last bounce",
    nullable: true,
    source: "entity"
  },
  {
    name: "lastSent",
    dataType: "datetime",
    description: "Date last sent",
    nullable: true,
    source: "entity"
  },
  {
    name: "dbi_agent_id",
    dataType: "int",
    description: "DBI agent ID (foreign key, optional)",
    nullable: true,
    source: "entity"
  },
  {
    name: "appointment_id",
    dataType: "int",
    description: "Appointment ID (foreign key, optional)",
    nullable: true,
    source: "entity"
  },
  {
    name: "lastBounceCode",
    dataType: "int",
    description: "Code from last bounce",
    nullable: true,
    source: "entity"
  },
  {
    name: "lastBounceReason",
    dataType: "string",
    description: "Reason for last bounce",
    nullable: true,
    maxLength: 4000,
    source: "entity"
  }
];
