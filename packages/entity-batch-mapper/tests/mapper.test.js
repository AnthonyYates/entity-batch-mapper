import test from "node:test";
import assert from "node:assert/strict";

import { EntityBatchMapper, createDefaultMapper } from "../dist/index.js";

test("recursive contact mapping emits person table rows", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 0,
    name: "Acme",
    country: { countryId: 220 },
    business: { id: 3 },
    category: { id: 1 },
    emails: [{ value: "acme@example.com" }],
    phones: [{ value: "+47 22 00 01" }],
    persons: [{
      personId: 0,
      contact: { contactId: 0 },
      firstname: "A",
      lastname: "One",
      emails: [{ value: "a.one@example.com" }],
      privatePhones: [{ value: "+47 99 00 01" }],
      customFields: {
        personPreference: "Person-A",
        personLevel: "7",
        x_personGroup: "A"
      }
    }]
  }], "upsert");

  const personTable = preview.tables.find((table) => table.physicalTableName === "person");
  assert.ok(personTable, "Expected person table from recursive mapping.");
  assert.equal(personTable.rows.length, 1);
  assert.deepEqual(
    personTable.columns.slice(0, 4),
    ["person_id", "contact_id", "firstname", "lastname"]
  );
  assert.ok(personTable.sourceTableNames.includes("person"));

  const emailTable = preview.tables.find((table) => table.physicalTableName === "email");
  assert.ok(emailTable, "Expected shared email table.");
  assert.equal(emailTable.rows.length, 2);
  assert.ok(emailTable.sourceTableNames.includes("contact.email"));
  assert.ok(emailTable.sourceTableNames.includes("person.email"));

  const phoneTable = preview.tables.find((table) => table.physicalTableName === "phone");
  assert.ok(phoneTable, "Expected shared phone table.");
  assert.equal(phoneTable.rows.length, 2);

  const personUdefTable = preview.tables.find((table) => table.physicalTableName === "udpersonsmall");
  assert.ok(personUdefTable, "Expected person UDEF table from recursive mapping.");
  assert.ok(personUdefTable.columns.includes("personPreference"));

  assert.ok(personTable.columns.includes("x_personGroup"), "Expected dynamic x_ column in person table.");
});

test("udef upsert keeps safe no-match behavior", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 0,
    name: "UDEF Co",
    customFields: {
      customerTier: "External-1",
      preferredChannel: "42"
    }
  }], "upsert");

  const payload = mapper.toUpsertPayload(preview, {
    deleteUnmatched: true,
    nomatchAction: "DeleteRow"
  });

  const udefPayload = payload.find((table) => table.tableName === "udcontactsmall");
  assert.ok(udefPayload, "Expected udef payload table.");
  assert.equal(udefPayload.deleteUnmatched, false);
  assert.equal(udefPayload.nomatchAction, "NoChange");
});

test("customFields maps non-x_ keys as literal UDEF columns", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 0,
    name: "UDEF Key Co",
    customFields: {
      customerCategory: "A",
      "Acme.CustomProgid": "B"
    }
  }], "upsert");

  const small = preview.tables.find((table) => table.physicalTableName === "udcontactsmall");
  const large = preview.tables.find((table) => table.physicalTableName === "udcontactlarge");
  assert.ok(small, "Expected udcontactsmall row for non-x_ custom fields.");
  assert.ok(small.columns.includes("customerCategory"));
  assert.ok(small.columns.includes("Acme.CustomProgid"));
  assert.equal(small.rows.length, 1);
  assert.ok(!large, "Did not expect udcontactlarge routing without explicit mapping.");
});

test("customFields keys do not require SuperOffice prefix", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 0,
    name: "Free Progid",
    customFields: {
      CustomTextProgId: "value"
    }
  }], "upsert");

  const udef = preview.tables.find((table) => table.physicalTableName === "udcontactsmall");
  assert.ok(udef, "Expected udef row for custom key name.");
  assert.ok(udef.columns.includes("CustomTextProgId"));
});

test("customFields ignores metadata suffix keys for extra and udef", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 0,
    name: "Suffix Filter Co",
    customFields: {
      x_sale: "[I:0]",
      "x_sale:org": "[I:0]",
      "x_sale:DisplayText": "No",
      "x_sale:DisplayTooltip": "tooltip",
      MyUserDefinedField1: "[I:1]",
      "MyUserDefinedField1:org": "[I:1]",
      "MyUserDefinedField1:DisplayText": "Yes",
      "MyUserDefinedField1:DisplayTooltip": "tooltip"
    }
  }], "upsert");

  const contact = preview.tables.find((table) => table.physicalTableName === "contact");
  assert.ok(contact, "Expected contact table.");
  assert.ok(contact.columns.includes("x_sale"));
  assert.ok(!contact.columns.includes("x_sale:org"));
  assert.ok(!contact.columns.includes("x_sale:DisplayText"));
  assert.ok(!contact.columns.includes("x_sale:DisplayTooltip"));

  const udef = preview.tables.find((table) => table.physicalTableName === "udcontactsmall");
  assert.ok(udef, "Expected udef table.");
  assert.ok(udef.columns.includes("MyUserDefinedField1"));
  assert.ok(!udef.columns.includes("MyUserDefinedField1:org"));
  assert.ok(!udef.columns.includes("MyUserDefinedField1:DisplayText"));
  assert.ok(!udef.columns.includes("MyUserDefinedField1:DisplayTooltip"));
});

test("sale entity array with customFields transforms into sale and udef rows", () => {
  const mapper = createDefaultMapper();

  const entities = [
    {
      saleId: 0,
      heading: "Sale A",
      associate: { associateId: 11 },
      contact: { contactId: 21 },
      person: { personId: 31 },
      project: { projectId: 41 },
      status: 1,
      amount: 1000,
      probability: 60,
      customFields: {
        x_margin: "[F:10.5]",
        "x_margin:org": "[F:10.5]",
        DealStage: "Prospect",
        "DealStage:DisplayText": "Prospect"
      }
    },
    {
      saleId: 0,
      heading: "Sale B",
      associate: { associateId: 12 },
      contact: { contactId: 22 },
      person: { personId: 32 },
      project: { projectId: 42 },
      status: 2,
      amount: 2000,
      probability: 80,
      customFields: {
        x_team_id: "Blue",
        "x_team_id:DisplayTooltip": "Sales team",
        MyCustomProgId: "[I:7]",
        "MyCustomProgId:org": "[I:7]"
      }
    }
  ];

  const preview = mapper.mapEntities("sale", entities, "upsert");

  const saleTable = preview.tables.find((table) => table.physicalTableName === "sale");
  assert.ok(saleTable, "Expected sale table.");
  const saleRows = saleTable.rows.map((row) => Object.fromEntries(
    saleTable.columns.map((column, index) => [column, row.values[index]])
  ));

  assert.deepEqual(saleRows, [
    {
      sale_id: "0",
      heading: "Sale A",
      associate_id: "11",
      contact_id: "21",
      person_id: "31",
      project_id: "41",
      status: "1",
      saledate: "",
      amount: "1000",
      probability: "60",
      x_margin: "[F:10.5]",
      x_team_id: ""
    },
    {
      sale_id: "0",
      heading: "Sale B",
      associate_id: "12",
      contact_id: "22",
      person_id: "32",
      project_id: "42",
      status: "2",
      saledate: "",
      amount: "2000",
      probability: "80",
      x_margin: "",
      x_team_id: "Blue"
    }
  ]);
  assert.ok(!saleTable.columns.includes("x_margin:org"));
  assert.ok(!saleTable.columns.includes("x_team_id:DisplayTooltip"));

  const udefTable = preview.tables.find((table) => table.physicalTableName === "udsalesmall");
  assert.ok(udefTable, "Expected udsalesmall table.");
  const udefRows = udefTable.rows.map((row) => Object.fromEntries(
    udefTable.columns.map((column, index) => [column, row.values[index]])
  ));

  assert.deepEqual(udefRows, [
    {
      sale_id: "0",
      DealStage: "Prospect",
      MyCustomProgId: ""
    },
    {
      sale_id: "0",
      DealStage: "",
      MyCustomProgId: "[I:7]"
    }
  ]);
  assert.ok(!udefTable.columns.includes("DealStage:DisplayText"));
  assert.ok(!udefTable.columns.includes("MyCustomProgId:org"));

  const payload = mapper.toUpsertPayload(preview);
  const salePayload = payload.find((table) => table.tableName === "sale");
  const udefPayload = payload.find((table) => table.tableName === "udsalesmall");
  assert.ok(salePayload, "Expected sale payload.");
  assert.ok(udefPayload, "Expected udef payload.");
  assert.equal(salePayload.data.length, 2);
  assert.equal(udefPayload.data.length, 2);
});

test("insert rejects extra table payloads with explicit primary key", () => {
  const mapper = new EntityBatchMapper().register({
    entityType: "extraDemo",
    tableName: "y_demo",
    tableKind: "extra",
    primaryKeyColumn: "id",
    columns: ["id", "x_name"],
    extractRows: (entity) => [entity],
    keys: ["id"]
  });

  const preview = mapper.mapEntities("extraDemo", [{ id: 0, x_name: "Row 1" }], "insert");

  assert.throws(() => {
    mapper.toInsertPayload(preview);
  }, /must not contain primary key column/);
});

test("payloads are emitted in execution order", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 0,
    name: "Order Co",
    emails: [{ value: "order@example.com" }],
    persons: [{
      personId: 0,
      contact: { contactId: 0 },
      firstname: "Order",
      lastname: "Tester"
    }]
  }], "upsert");

  const orders = preview.tables.map((table) => table.executionOrder);
  const sorted = [...orders].sort((left, right) => left - right);
  assert.deepEqual(orders, sorted);
});

test("main entity specs produce root rows", () => {
  const mapper = createDefaultMapper();

  const cases = [
    { entityType: "associate", payload: { associateId: 0, personId: 1, name: "assoc", groupIdx: 1, type: 1, deleted: false }, table: "associate" },
    { entityType: "appointment", payload: { appointmentId: 0, title: "Meet", associate: { associateId: 1 }, contact: { contactId: 1 }, person: { personId: 1 }, project: { projectId: 1 }, completed: 1 }, table: "appointment" },
    { entityType: "document", payload: { documentId: 0, header: "Doc", name: "doc.txt", associate: { associateId: 1 }, contact: { contactId: 1 }, person: { personId: 1 }, project: { projectId: 1 }, sale: { saleId: 1 }, completed: 0 }, table: "document" },
    { entityType: "sale", payload: { saleId: 0, heading: "Sale", associate: { associateId: 1 }, contact: { contactId: 1 }, person: { personId: 1 }, project: { projectId: 1 }, status: 1, amount: 10, probability: 50 }, table: "sale" },
    { entityType: "project", payload: { projectId: 0, name: "Project", projectNumber: "P-1", associate: { associateId: 1 }, projectStatus: { id: 1 }, projectType: { id: 1 }, completed: false }, table: "project" },
    { entityType: "selection", payload: { selectionId: 0, name: "Selection", associate: { associateId: 1 }, selectionType: 0, targetTableNumber: 7, targetTableName: "contact", completed: false }, table: "selection" },
    { entityType: "ticket", payload: { ticketId: 0, title: "Ticket", ownedBy: { associateId: 1 }, person: { personId: 1 }, category: { ticketCategoryId: 1 }, priority: { ticketPriorityId: 1 }, status: { ticketStatusId: 1 }, baseStatus: 1, origin: 0 }, table: "ticket" }
  ];

  for (const scenario of cases) {
    const preview = mapper.mapEntities(scenario.entityType, [scenario.payload], "upsert");
    const rootTable = preview.tables.find((table) => table.physicalTableName === scenario.table);
    assert.ok(rootTable, `Expected ${scenario.table} table for ${scenario.entityType}`);
    assert.equal(rootTable.rows.length, 1);
  }
});

test("project and ticket children map to shared child tables", () => {
  const mapper = createDefaultMapper();

  const projectPreview = mapper.mapEntities("project", [{
    projectId: 0,
    name: "Project Child",
    projectMembers: [{
      projectmemberId: 0,
      projectId: 0,
      personId: 5,
      contactId: 6,
      projectMemberTypeId: 1,
      comment: "Member"
    }],
    urls: [{ value: "https://example.com/p/1", strippedValue: "Project site" }]
  }], "upsert");

  const projectMemberTable = projectPreview.tables.find((table) => table.physicalTableName === "projectmember");
  assert.ok(projectMemberTable, "Expected projectmember table from child mapping.");
  assert.equal(projectMemberTable.rows.length, 1);

  const projectUrlTable = projectPreview.tables.find((table) => table.physicalTableName === "url");
  assert.ok(projectUrlTable, "Expected project URL child rows in url table.");
  assert.equal(projectUrlTable.rows.length, 1);

  const ticketPreview = mapper.mapEntities("ticket", [{
    ticketId: 0,
    title: "Ticket Child",
    secondaryPersons: [{ personId: 8 }, { personId: 9 }]
  }], "upsert");

  const ticketPersonTable = ticketPreview.tables.find((table) => table.physicalTableName === "ticket_person");
  assert.ok(ticketPersonTable, "Expected ticket secondary person rows.");
  assert.equal(ticketPersonTable.rows.length, 2);
});

test("unknown entity type yields empty preview and payloads", () => {
  const mapper = createDefaultMapper();
  const preview = mapper.mapEntities("unknown-entity", [{ id: 1 }], "upsert");

  assert.equal(preview.tables.length, 0);
  assert.equal(preview.graph.length, 0);

  const insertPayload = mapper.toInsertPayload(preview);
  const upsertPayload = mapper.toUpsertPayload(preview);
  assert.deepEqual(insertPayload, []);
  assert.deepEqual(upsertPayload, []);
});

test("upsert payload uses physical table names for merged child sources", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 0,
    name: "Merge Co",
    emails: [{ value: "contact@example.com" }],
    phones: [{ value: "+47 22 00 00" }],
    persons: [{
      personId: 0,
      contact: { contactId: 0 },
      firstname: "Merge",
      lastname: "Person",
      emails: [{ value: "person@example.com" }],
      privatePhones: [{ value: "+47 99 00 00" }]
    }]
  }], "upsert");

  const payload = mapper.toUpsertPayload(preview);
  const emailPayload = payload.find((table) => table.tableName === "email");
  const phonePayload = payload.find((table) => table.tableName === "phone");

  assert.ok(emailPayload, "Expected merged email payload by physical table name.");
  assert.ok(phonePayload, "Expected merged phone payload by physical table name.");
  assert.equal(emailPayload.data.length, 2);
  assert.equal(phonePayload.data.length, 2);
});

test("customFields x_ values are emitted in main table payload", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 0,
    name: "Extra Co",
    customFields: {
      x_packageName: "premium"
    }
  }], "upsert");

  const contactTable = preview.tables.find((table) => table.physicalTableName === "contact");
  assert.ok(contactTable, "Expected contact table.");
  assert.ok(contactTable.columns.includes("x_packageName"), "Expected dynamic x_ column on contact table.");

  const payload = mapper.toUpsertPayload(preview);
  const contactPayload = payload.find((table) => table.tableName === "contact");
  assert.ok(contactPayload, "Expected contact payload.");
  assert.ok(contactPayload.columns.includes("x_packageName"), "Expected x_ column in payload.");
});

test("upsert rejects tables without key columns", () => {
  const mapper = new EntityBatchMapper().register({
    entityType: "nokey",
    tableName: "nokey",
    columns: ["id", "name"],
    extractRows: (entity) => [entity]
  });

  const preview = mapper.mapEntities("nokey", [{ id: 1, name: "A" }], "upsert");

  assert.throws(() => {
    mapper.toUpsertPayload(preview);
  }, /requires at least one key column/);
});

test("address mapping emits person street and contact street/postal rows", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 0,
    name: "Address Co",
    address: {
      street: {
        address1: "Storgata 1",
        city: "Oslo",
        zipcode: "0101"
      },
      postal: {
        address1: "Postboks 1",
        city: "Oslo",
        zipcode: "0102"
      },
      wgs84Latitude: 59.91,
      wgs84Longitude: 10.75
    },
    persons: [{
      personId: 0,
      contact: { contactId: 0 },
      firstname: "A",
      lastname: "B",
      address: {
        street: {
          address1: "Personveien 9",
          city: "Oslo",
          zipcode: "0199"
        },
        wgs84Latitude: 59.92,
        wgs84Longitude: 10.76
      }
    }]
  }], "upsert");

  const addressTable = preview.tables.find((table) => table.physicalTableName === "address");
  assert.ok(addressTable, "Expected merged address table.");
  assert.equal(addressTable.rows.length, 3);
  assert.ok(addressTable.sourceTableNames.includes("contact.address"));
  assert.ok(addressTable.sourceTableNames.includes("person.address"));

  const asObjects = addressTable.rows.map((row) => Object.fromEntries(addressTable.columns.map((col, idx) => [col, row.values[idx]])));
  const atypes = asObjects.map((row) => row.atype_idx).sort();
  assert.deepEqual(atypes, ["1", "16387", "2"].sort());
});

test("address mapping skips blank structured addresses and ignores localized fallback in v1", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 0,
    name: "No Address",
    address: {
      street: {
        address1: "",
        address2: "",
        address3: "",
        city: "",
        state: "",
        county: "",
        zipcode: ""
      },
      localizedAddress: [[{ name: "StreetAddress1", value: "Localized street" }]]
    }
  }], "upsert");

  const addressTable = preview.tables.find((table) => table.physicalTableName === "address");
  assert.ok(!addressTable, "Did not expect address rows for blank structured address in v1.");
});
