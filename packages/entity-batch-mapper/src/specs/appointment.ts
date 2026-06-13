import type { AppointmentEntity } from "@superoffice/webapi";
import { childOf, defineEntitySpec } from "../specHelpers.js";
import type { EntityBatchMapperSpec } from "../types.js";
import { pickExtraFields, pickUdefFields } from "./shared/customFields.js";

export function createAppointmentEntitySpec(): EntityBatchMapperSpec<AppointmentEntity> {
  return defineEntitySpec<AppointmentEntity>({
    entityType: "appointment",
    tableName: "appointment",
    physicalTableName: "appointment",
    tableKind: "built-in",
    primaryKeyColumn: "appointment_id",
    columns: [
      "appointment_id",
      "title",
      "associate_id",
      "contact_id",
      "person_id",
      "project_id",
      "start_date",
      "end_date",
      "completed",
    ],
    dynamicColumnPrefixes: ["x_"],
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
    }],
    children: [
      childOf("customFields", {
        entityType: "appointment.udef-small",
        tableName: "appointment.udef-small",
        physicalTableName: "udappntsmall",
        tableKind: "udef-small",
        columns: ["appointment_id"],
        dynamicColumnPrefixes: [""],
        keys: ["appointment_id"],
        extractRows: (value, entity) => {
          const udef = pickUdefFields(value);
          if (Object.keys(udef).length === 0) {
            return [];
          }

          return [{
            appointment_id: entity.appointmentId ?? 0,
            ...udef,
          }];
        },
      }),
    ],
  });
}
