export interface SampleEntity<TName extends string = string> {
  entityType: TName;
  name: string;
  payload: Record<string, unknown>;
}

export const ROOT_ENTITY_TYPES = [
  "associate",
  "appointment",
  "contact",
  "document",
  "person",
  "project",
  "sale",
  "selection",
  "ticket"
] as const;

export type RootEntityType = typeof ROOT_ENTITY_TYPES[number];

function createContactSample(index: number): Record<string, unknown> {
  return {
    contactId: 2,
    name: `Company ${index + 1}`,
    country: { countryId: 220 - index },
    business: { id: (index % 6) + 1 },
    category: { id: (index % 4) + 1 },
    address: {
      street: {
        address1: `Street ${index + 1}`,
        city: "Oslo",
        zipcode: `01${(index + 10).toString().padStart(2, "0")}`
      },
      postal: {
        address1: `Postbox ${index + 1}`,
        city: "Oslo",
        zipcode: `02${(index + 10).toString().padStart(2, "0")}`
      },
      wgs84Latitude: 59.91,
      wgs84Longitude: 10.75
    },
    emails: [{ value: `company${index + 1}@example.com` }],
    urls: [{ value: `https://example.com/company-${index + 1}` }],
    phones: [{ value: `+47 22 00 0${index + 1}` }],
    faxes: [{ value: `+47 23 00 0${index + 1}` }],
    persons: [
      {
        personId: 0,
        contact: { contactId: 0 },
        firstname: `Alex${index + 1}`,
        lastname: "Example",
        emails: [{ value: `alex${index + 1}@example.com` }],
        privatePhones: [{ value: `+47 99 00 0${index + 1}` }],
        customFields: {
          PersonExternalRef: `PersonExt-${index + 1}`,
          PersonYear: `${2000 + index}`,
          "PersonYear:DisplayText": `${2000 + index}`,
          x_personSource: "sample"
        }
      }
    ],
    customFields: {
      ExternalRef: `ExternalRef-${index + 1}`,
      SequenceNo: `${1000 + index}`,
      "ExternalRef:org": `ExternalRef-${index + 1}`,
      x_packageName: `package-${index + 1}`
    }
  };
}

function createPersonSample(index: number): Record<string, unknown> {
  return {
    personId: 0,
    contact: { contactId: index + 1 },
    firstname: `Person${index + 1}`,
    lastname: "Example",
    address: {
      street: {
        address1: `Person Street ${index + 1}`,
        city: "Oslo",
        zipcode: `03${(index + 10).toString().padStart(2, "0")}`
      },
      wgs84Latitude: 59.92,
      wgs84Longitude: 10.76
    },
    customFields: {
      PersonCode: `Person-${index + 1}`,
      PersonRank: `${3000 + index}`,
      "PersonRank:DisplayTooltip": "Internal rank",
      x_personSegment: "sample"
    },
    emails: [{ value: `person${index + 1}@example.com` }],
    privatePhones: [{ value: `+47 99 10 0${index + 1}` }],
  };
}

function createAssociateSample(index: number): Record<string, unknown> {
  return {
    associateId: 0,
    personId: index + 10,
    name: `assoc${index + 1}`,
    groupIdx: 1,
    type: 1,
    deleted: false
  };
}

function createAppointmentSample(index: number): Record<string, unknown> {
  return {
    appointmentId: 0,
    title: `Appointment ${index + 1}`,
    associate: { associateId: 1 },
    contact: { contactId: index + 1 },
    person: { personId: index + 100 },
    project: { projectId: index + 200 },
    startDate: new Date(Date.UTC(2026, 0, index + 1, 9, 0, 0)),
    endDate: new Date(Date.UTC(2026, 0, index + 1, 10, 0, 0)),
    completed: 1,
    customFields: {
      AppointmentType: "Onsite",
      "AppointmentType:DisplayText": "Onsite",
      x_calendarColor: "green"
    }
  };
}

function createDocumentSample(index: number): Record<string, unknown> {
  return {
    documentId: 0,
    header: `Document ${index + 1}`,
    name: `document-${index + 1}.docx`,
    associate: { associateId: 1 },
    contact: { contactId: index + 1 },
    person: { personId: index + 100 },
    project: { projectId: index + 200 },
    sale: { saleId: index + 300 },
    date: new Date(Date.UTC(2026, 1, index + 1)),
    completed: 0,
    customFields: {
      DocumentClass: "Internal",
      "DocumentClass:org": "Internal",
      x_documentTag: "sample"
    }
  };
}

function createSaleSample(index: number): Record<string, unknown> {
  return {
    saleId: 0,
    heading: `Sale ${index + 1}`,
    associate: { associateId: 1 },
    contact: { contactId: index + 1 },
    person: { personId: index + 100 },
    project: { projectId: index + 200 },
    status: 1,
    saledate: new Date(Date.UTC(2026, 2, index + 1)),
    amount: 10000 + index * 250,
    probability: 65,
    customFields: {
      SaleStage: "Prospect",
      "SaleStage:DisplayText": "Prospect",
      x_margin: `[F:${10 + index}]`
    }
  };
}

function createProjectSample(index: number): Record<string, unknown> {
  return {
    projectId: 0,
    name: `Project ${index + 1}`,
    projectNumber: `PRJ-${100 + index}`,
    associate: { associateId: 1 },
    projectStatus: { id: 1 },
    projectType: { id: 1 },
    completed: false,
    customFields: {
      ProjectProgram: "Growth",
      "ProjectProgram:DisplayTooltip": "Program",
      x_projectTheme: "blue"
    },
    projectMembers: [
      {
        projectmemberId: 0,
        projectId: 0,
        personId: index + 100,
        contactId: index + 1,
        projectMemberTypeId: 1,
        comment: "Generated sample"
      }
    ],
    urls: [{ value: `https://example.com/projects/${index + 1}`, strippedValue: "Project site" }]
  };
}

function createSelectionSample(index: number): Record<string, unknown> {
  return {
    selectionId: 0,
    name: `Selection ${index + 1}`,
    associate: { associateId: 1 },
    selectionType: 0,
    targetTableNumber: 7,
    targetTableName: "contact",
    completed: false,
    customFields: {
      SelectionSource: "Automation",
      "SelectionSource:org": "Automation",
      x_segment: "north"
    }
  };
}

function createTicketSample(index: number): Record<string, unknown> {
  return {
    ticketId: 0,
    title: `Ticket ${index + 1}`,
    ownedBy: { associateId: 1 },
    person: { personId: index + 100 },
    category: { ticketCategoryId: 2 },
    priority: { ticketPriorityId: 1 },
    status: { ticketStatusId: 3 },
    baseStatus: 1,
    origin: 0,
    deadline: new Date(Date.UTC(2026, 3, index + 1)),
    secondaryPersons: [{ personId: index + 101 }, { personId: index + 102 }],
    customFields: {
      TicketChannel: "Email",
      "TicketChannel:DisplayText": "Email",
      x_ticketCategory: "general"
    }
  };
}

export function createSampleEntity(entityType: string, index: number): SampleEntity {
  const byEntityType: Record<RootEntityType, (sampleIndex: number) => Record<string, unknown>> = {
    contact: createContactSample,
    person: createPersonSample,
    associate: createAssociateSample,
    appointment: createAppointmentSample,
    document: createDocumentSample,
    sale: createSaleSample,
    project: createProjectSample,
    selection: createSelectionSample,
    ticket: createTicketSample
  };

  const sampleFactory = byEntityType[entityType as RootEntityType];
  if (sampleFactory) {
    return {
      entityType,
      name: `${entityType}-${index + 1}`,
      payload: sampleFactory(index)
    };
  }

  return {
    entityType,
    name: `${entityType}-${index + 1}`,
    payload: {
      id: index + 1,
      name: `${entityType} ${index + 1}`,
      active: index % 2 === 0,
      created: new Date(Date.UTC(2026, 0, index + 1))
    }
  };
}

export function createSampleEntities(entityType: string, count: number): SampleEntity[] {
  return Array.from({ length: count }, (_, index) => createSampleEntity(entityType, index));
}

export function createEntityExamples(): Record<RootEntityType, SampleEntity<RootEntityType>> {
  return {
    associate: createSampleEntity("associate", 0) as SampleEntity<"associate">,
    appointment: createSampleEntity("appointment", 0) as SampleEntity<"appointment">,
    contact: createSampleEntity("contact", 0) as SampleEntity<"contact">,
    document: createSampleEntity("document", 0) as SampleEntity<"document">,
    person: createSampleEntity("person", 0) as SampleEntity<"person">,
    project: createSampleEntity("project", 0) as SampleEntity<"project">,
    sale: createSampleEntity("sale", 0) as SampleEntity<"sale">,
    selection: createSampleEntity("selection", 0) as SampleEntity<"selection">,
    ticket: createSampleEntity("ticket", 0) as SampleEntity<"ticket">,
  };
}

export function createAllEntityExamples(): SampleEntity<RootEntityType>[] {
  return ROOT_ENTITY_TYPES.map((entityType) => createSampleEntity(entityType, 0) as SampleEntity<RootEntityType>);
}
