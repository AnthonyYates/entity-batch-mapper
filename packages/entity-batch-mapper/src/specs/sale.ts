import type { SaleEntity } from "@superoffice/webapi";
import { childOf, defineEntitySpec } from "../specHelpers.js";
import type { EntityBatchMapperSpec } from "../types.js";
import { pickExtraFields, pickUdefFields } from "./shared/customFields.js";

export function createSaleEntitySpec(): EntityBatchMapperSpec<SaleEntity> {
  return defineEntitySpec<SaleEntity>({
    entityType: "sale",
    tableName: "sale",
    physicalTableName: "sale",
    tableKind: "built-in",
    primaryKeyColumn: "sale_id",
    columns: [
      "sale_id",
      "heading",
      "associate_id",
      "contact_id",
      "person_id",
      "project_id",
      "status",
      "saledate",
      "amount",
      "probability",
    ],
    dynamicColumnPrefixes: ["x_"],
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
    }],
    children: [
      childOf("customFields", {
        entityType: "sale.udef-small",
        tableName: "sale.udef-small",
        physicalTableName: "udsalesmall",
        tableKind: "udef-small",
        columns: ["sale_id"],
        dynamicColumnPrefixes: [""],
        keys: ["sale_id"],
        extractRows: (value, entity) => {
          const udef = pickUdefFields(value);
          if (Object.keys(udef).length === 0) {
            return [];
          }

          return [{
            sale_id: entity.saleId ?? 0,
            ...udef,
          }];
        },
      }),
    ],
  });
}
