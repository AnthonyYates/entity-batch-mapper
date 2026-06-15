import type { SaleEntity } from "@superoffice/webapi";
import { childOf, defineEntitySpec } from "../specHelpers.js";
import type { EntityBatchMapperSpec } from "../types.js";
import { columnsToNames } from "../types.js";
import { pickExtraFields, pickUdefFields } from "./shared/customFields.js";
import { saleColumns } from "./shared/sale-columns.js";

export function createSaleEntitySpec(): EntityBatchMapperSpec<SaleEntity> {
  return defineEntitySpec<SaleEntity>({
    entityType: "sale",
    tableName: "sale",
    physicalTableName: "sale",
    tableKind: "built-in",
    primaryKeyColumn: "sale_id",
    columns: saleColumns,
    dynamicColumnPrefixes: ["x_"],
    includeUdefColumns: true,
    keys: ["sale_id"],
    extractRows: (entity) => [{
      sale_id: entity.saleId ?? 0,
      heading: entity.heading ?? "",
      associate_id: entity.associate?.associateId ?? 0,
      contact_id: entity.contact?.contactId ?? 0,
      person_id: entity.person?.personId ?? 0,
      project_id: entity.project?.projectId ?? 0,
      status: entity.status ?? 0,
      saledate: entity.saledate ?? null,
      amount: entity.amount ?? 0,
      probability: entity.probability ?? 0,
      ...pickExtraFields(entity.customFields),
      ...pickUdefFields(entity.customFields, columnsToNames(saleColumns)),
    }],
    children: [],
  });
}
