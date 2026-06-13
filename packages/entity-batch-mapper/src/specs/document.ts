import type { DocumentEntity } from "@superoffice/webapi";
import { childOf, defineEntitySpec } from "../specHelpers.js";
import type { EntityBatchMapperSpec } from "../types.js";
import { pickExtraFields, pickUdefFields } from "./shared/customFields.js";

export function createDocumentEntitySpec(): EntityBatchMapperSpec<DocumentEntity> {
  return defineEntitySpec<DocumentEntity>({
    entityType: "document",
    tableName: "document",
    physicalTableName: "document",
    tableKind: "built-in",
    primaryKeyColumn: "document_id",
    columns: [
      "document_id",
      "header",
      "name",
      "associate_id",
      "contact_id",
      "person_id",
      "project_id",
      "sale_id",
      "date",
      "completed",
    ],
    dynamicColumnPrefixes: ["x_"],
    keys: ["document_id"],
    extractRows: (entity) => [{
      document_id: entity.documentId ?? 0,
      header: entity.header ?? "",
      name: entity.name ?? "",
      associate_id: entity.associate?.associateId ?? 0,
      contact_id: entity.contact?.contactId ?? 0,
      person_id: entity.person?.personId ?? 0,
      project_id: entity.project?.projectId ?? 0,
      sale_id: entity.sale?.saleId ?? 0,
      date: entity.date ?? null,
      completed: entity.completed ?? 0,
      ...pickExtraFields(entity.customFields),
    }],
    children: [
      childOf("customFields", {
        entityType: "document.udef-small",
        tableName: "document.udef-small",
        physicalTableName: "uddocsmall",
        tableKind: "udef-small",
        columns: ["document_id"],
        dynamicColumnPrefixes: [""],
        keys: ["document_id"],
        extractRows: (value, entity) => {
          const udef = pickUdefFields(value);
          if (Object.keys(udef).length === 0) {
            return [];
          }

          return [{
            document_id: entity.documentId ?? 0,
            ...udef,
          }];
        },
      }),
    ],
  });
}
