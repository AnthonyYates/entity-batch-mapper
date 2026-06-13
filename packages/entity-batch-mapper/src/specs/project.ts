import type { ProjectEntity } from "@superoffice/webapi";
import { childOf, defineEntitySpec } from "../specHelpers.js";
import type { EntityBatchMapperSpec } from "../types.js";
import { pickExtraFields, pickUdefFields } from "./shared/customFields.js";

export function createProjectEntitySpec(): EntityBatchMapperSpec<ProjectEntity> {
  return defineEntitySpec<ProjectEntity>({
    entityType: "project",
    tableName: "project",
    physicalTableName: "project",
    tableKind: "built-in",
    primaryKeyColumn: "project_id",
    columns: ["project_id", "name", "project_number", "associate_id", "status_id", "type_id", "completed"],
    dynamicColumnPrefixes: ["x_"],
    keys: ["project_id"],
    extractRows: (entity) => [{
      project_id: entity.projectId ?? 0,
      name: entity.name ?? "",
      project_number: entity.projectNumber ?? "",
      associate_id: entity.associate?.associateId ?? 0,
      status_id: entity.projectStatus?.id ?? 0,
      type_id: entity.projectType?.id ?? 0,
      completed: entity.completed ? 1 : 0,
      ...pickExtraFields(entity.customFields),
    }],
    children: [
      childOf("customFields", {
        entityType: "project.udef-small",
        tableName: "project.udef-small",
        physicalTableName: "udprojectsmall",
        tableKind: "udef-small",
        columns: ["project_id"],
        dynamicColumnPrefixes: [""],
        keys: ["project_id"],
        extractRows: (value, entity) => {
          const udef = pickUdefFields(value);
          if (Object.keys(udef).length === 0) {
            return [];
          }

          return [{
            project_id: entity.projectId ?? 0,
            ...udef,
          }];
        },
      }),
      childOf("projectMembers", {
        linkedEntityType: "project-member",
        entityType: "project-member",
        tableName: "projectmember",
        columns: [],
        extractEntities: (value) => Array.isArray(value) ? value : [],
        extractRows: () => [],
      }),
      childOf("urls", {
        entityType: "project.url",
        tableName: "project.url",
        physicalTableName: "url",
        tableKind: "built-in",
        columns: ["project_id", "url_address", "description"],
        keys: ["project_id", "url_address"],
        extractRows: (value, parentEntity) => {
          if (!Array.isArray(value)) {
            return [];
          }

          return value.map((url) => ({
            // URL child values come as EntityElement-like objects.
            // We keep this shape guard local to avoid widening root types.
            project_id: parentEntity.projectId ?? 0,
            url_address: (url as { value?: string } | undefined)?.value ?? "",
            description: (url as { strippedValue?: string } | undefined)?.strippedValue ?? "",
          }));
        },
      }),
    ],
  });
}
