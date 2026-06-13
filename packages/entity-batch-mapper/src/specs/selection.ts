import type { SelectionEntity } from "@superoffice/webapi";
import { defineEntitySpec } from "../specHelpers.js";
import type { EntityBatchMapperSpec } from "../types.js";

export function createSelectionEntitySpec(): EntityBatchMapperSpec<SelectionEntity> {
  return defineEntitySpec<SelectionEntity>({
    entityType: "selection",
    tableName: "selection",
    physicalTableName: "selection",
    tableKind: "built-in",
    primaryKeyColumn: "selection_id",
    columns: [
      "selection_id",
      "name",
      "associate_id",
      "selection_type",
      "target_table_number",
      "target_table_name",
      "completed",
    ],
    keys: ["selection_id"],
    extractRows: (entity) => [{
      selection_id: entity.selectionId ?? 0,
      name: entity.name ?? "",
      associate_id: entity.associate?.associateId ?? 0,
      selection_type: entity.selectionType ?? 0,
      target_table_number: entity.targetTableNumber ?? 0,
      target_table_name: entity.targetTableName ?? "",
      completed: entity.completed ? 1 : 0,
    }],
  });
}
