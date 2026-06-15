import type { Associate } from "@superoffice/webapi";
import { defineEntitySpec } from "../specHelpers.js";
import type { EntityBatchMapperSpec } from "../types.js";
import { associateColumns } from "./shared/associate-columns.js";

export function createAssociateEntitySpec(): EntityBatchMapperSpec<Associate> {
  return defineEntitySpec<Associate>({
    entityType: "associate",
    tableName: "associate",
    physicalTableName: "associate",
    tableKind: "built-in",
    primaryKeyColumn: "associate_id",
    columns: associateColumns,
    keys: ["associate_id"],
    extractRows: (entity) => [{
      associate_id: entity.associateId ?? 0,
      person_id: entity.personId ?? 0,
      name: entity.name ?? "",
      group_idx: entity.groupIdx ?? 0,
      type: entity.type ?? 0,
      deleted: entity.deleted ? 1 : 0,
    }],
  });
}
