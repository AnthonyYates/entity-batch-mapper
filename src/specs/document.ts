import type { DocumentEntity } from "@superoffice/webapi";
import { childOf, defineEntitySpec } from "../specHelpers.js";
import type { EntityBatchMapperSpec } from "../types.js";
import { columnsToNames } from "../types.js";
import { pickExtraFields, pickUdefFields } from "./shared/customFields.js";
import { documentColumns } from "./shared/document-columns.js";

export function createDocumentEntitySpec(): EntityBatchMapperSpec<DocumentEntity> {
  return defineEntitySpec<DocumentEntity>({
    entityType: "document",
    tableName: "document",
    physicalTableName: "document",
    tableKind: "built-in",
    primaryKeyColumn: "document_id",
    columns: documentColumns,
    dynamicColumnPrefixes: ["x_"],
    includeUdefColumns: true,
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
      ...pickUdefFields(entity.customFields, columnsToNames(documentColumns)),
    }],
    children: [],
  });
}
