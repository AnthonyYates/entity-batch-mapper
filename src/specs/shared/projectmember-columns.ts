import type { ColumnDef } from "../../types.js";

export const projectMemberColumns: ColumnDef[] = [
  { name: "projectmember_id", dataType: "int", description: "Project member ID (primary key)", nullable: false, source: "entity" },
  { name: "project_id", dataType: "int", description: "Project ID", nullable: false, source: "entity" },
  { name: "person_id", dataType: "int", description: "Person ID", nullable: false, source: "entity" },
  { name: "contact_id", dataType: "int", description: "Contact ID", nullable: false, source: "entity" },
  { name: "projectmember_type_id", dataType: "int", description: "Project member type ID", nullable: false, source: "entity" },
  { name: "comment", dataType: "string", description: "Comment", nullable: true, source: "entity" }
];
