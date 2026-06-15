import { EntityBatchMapper } from "./mapper.js";
import { createAppointmentEntitySpec } from "./specs/appointment.js";
import { createAssociateEntitySpec } from "./specs/associate.js";
import { createContactEntitySpec } from "./specs/contact.js";
import { createDocumentEntitySpec } from "./specs/document.js";
import { createPersonEntitySpec } from "./specs/person.js";
import { createProjectEntitySpec } from "./specs/project.js";
import { createProjectMemberEntitySpec } from "./specs/projectMember.js";
import { createSaleEntitySpec } from "./specs/sale.js";
import { createSelectionEntitySpec } from "./specs/selection.js";
import { createTicketEntitySpec } from "./specs/ticket.js";

export function createDefaultMapper(): EntityBatchMapper {
  return new EntityBatchMapper()
    .register(createAssociateEntitySpec())
    .register(createAppointmentEntitySpec())
    .register(createPersonEntitySpec())
    .register(createContactEntitySpec())
    .register(createDocumentEntitySpec())
    .register(createSaleEntitySpec())
    .register(createProjectMemberEntitySpec())
    .register(createProjectEntitySpec())
    .register(createSelectionEntitySpec())
    .register(createTicketEntitySpec());
}
