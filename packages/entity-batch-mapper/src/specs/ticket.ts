import type { TicketEntity } from "@superoffice/webapi";
import { childOf, defineEntitySpec } from "../specHelpers.js";
import type { EntityBatchMapperSpec } from "../types.js";

export function createTicketEntitySpec(): EntityBatchMapperSpec<TicketEntity> {
  return defineEntitySpec<TicketEntity>({
    entityType: "ticket",
    tableName: "ticket",
    physicalTableName: "ticket",
    tableKind: "built-in",
    primaryKeyColumn: "ticket_id",
    columns: [
      "ticket_id",
      "title",
      "owned_by",
      "person_id",
      "category_id",
      "priority_id",
      "status_id",
      "base_status",
      "origin",
      "deadline",
    ],
    keys: ["ticket_id"],
    extractRows: (entity) => [{
      ticket_id: entity.ticketId ?? 0,
      title: entity.title ?? "",
      owned_by: entity.ownedBy?.associateId ?? 0,
      person_id: entity.person?.personId ?? 0,
      category_id: entity.category?.ticketCategoryId ?? 0,
      priority_id: entity.priority?.ticketPriorityId ?? 0,
      status_id: entity.status?.ticketStatusId ?? 0,
      base_status: entity.baseStatus ?? 0,
      origin: entity.origin ?? 0,
      deadline: entity.deadline ?? null,
    }],
    children: [
      childOf("secondaryPersons", {
        entityType: "ticket.person",
        tableName: "ticket.person",
        physicalTableName: "ticket_person",
        tableKind: "built-in",
        columns: ["ticket_id", "person_id"],
        keys: ["ticket_id", "person_id"],
        extractRows: (value, parentEntity) => {
          if (!Array.isArray(value)) {
            return [];
          }

          return value.map((person) => ({
            ticket_id: parentEntity.ticketId ?? 0,
            person_id: (person as { personId?: number } | undefined)?.personId ?? 0,
          }));
        },
      }),
    ],
  });
}
