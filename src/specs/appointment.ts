import type { AppointmentEntity } from "@superoffice/webapi";
import { childOf, defineEntitySpec } from "../specHelpers.js";
import type { EntityBatchMapperSpec } from "../types.js";
import { columnsToNames } from "../types.js";
import { pickExtraFields, pickUdefFields } from "./shared/customFields.js";
import { appointmentColumns } from "./shared/appointment-columns.js";

export function createAppointmentEntitySpec(): EntityBatchMapperSpec<AppointmentEntity> {
  return defineEntitySpec<AppointmentEntity>({
    entityType: "appointment",
    tableName: "appointment",
    physicalTableName: "appointment",
    tableKind: "built-in",
    primaryKeyColumn: "appointment_id",
    columns: appointmentColumns,
    dynamicColumnPrefixes: ["x_"],
    includeUdefColumns: true,
    keys: ["appointment_id"],
    extractRows: (entity) => [{
      appointment_id: entity.appointmentId ?? 0,
      title: entity.title ?? "",
      associate_id: entity.associate?.associateId ?? 0,
      contact_id: entity.contact?.contactId ?? 0,
      person_id: entity.person?.personId ?? 0,
      project_id: entity.project?.projectId ?? 0,
      start_date: entity.startDate ?? null,
      end_date: entity.endDate ?? null,
      completed: entity.completed ?? 0,
      ...pickExtraFields(entity.customFields),
      ...pickUdefFields(entity.customFields, columnsToNames(appointmentColumns)),
    }],
    children: [],
  });
}
