import type { ProjectMember } from "@superoffice/webapi";
import { defineEntitySpec } from "../specHelpers.js";
import type { EntityBatchMapperSpec } from "../types.js";
import { projectMemberColumns } from "./shared/projectmember-columns.js";

export function createProjectMemberEntitySpec(): EntityBatchMapperSpec<ProjectMember> {
  return defineEntitySpec<ProjectMember>({
    entityType: "project-member",
    tableName: "projectmember",
    physicalTableName: "projectmember",
    tableKind: "built-in",
    primaryKeyColumn: "projectmember_id",
    columns: projectMemberColumns,
    keys: ["projectmember_id"],
    extractRows: (entity) => [{
      projectmember_id: entity.projectmemberId ?? 0,
      project_id: entity.projectId ?? 0,
      person_id: entity.personId ?? 0,
      contact_id: entity.contactId ?? 0,
      projectmember_type_id: entity.projectMemberTypeId ?? 0,
      comment: entity.comment ?? "",
    }],
  });
}
