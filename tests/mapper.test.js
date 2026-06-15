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
  assert.ok(personTable.columns.includes("person_id"));
  assert.ok(personTable.columns.includes("contact_id"));
  assert.ok(personTable.columns.includes("firstname"));
  assert.ok(personTable.columns.includes("lastname"));
  assert.ok(personTable.sourceTableNames.includes("person"));

  const emailTable = preview.tables.find((table) => table.physicalTableName === "email");
  assert.ok(emailTable, "Expected shared email table.");
  assert.equal(emailTable.rows.length, 2);
  assert.ok(emailTable.sourceTableNames.includes("contact.email"));
  assert.ok(emailTable.sourceTableNames.includes("person.email"));

  const phoneTable = preview.tables.find((table) => table.physicalTableName === "phone");
  assert.ok(phoneTable, "Expected shared phone table.");
  assert.equal(phoneTable.rows.length, 2);

  // UDEF fields should now be integrated as columns in the main table
  assert.ok(!preview.tables.some(t => t.physicalTableName === "udpersonsmall"), "Should not have separate udpersonsmall table");
  assert.ok(personTable.columns.includes("personPreference"), "Expected UDEF field as column in person table");
  assert.ok(personTable.columns.includes("personLevel"), "Expected UDEF field as column in person table");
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

  // UDEF fields should not appear in separate payload tables
  assert.ok(!payload.some(t => t.tableName === "udcontactsmall"), "Should not have separate udcontactsmall table");
  const contactPayload = payload.find((table) => table.tableName === "contact");
  assert.ok(contactPayload, "Expected contact payload table.");
  // UDEF columns should be in the main table for upsert
  assert.ok(contactPayload.columns.includes("customerTier"), "Expected UDEF column in contact payload");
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

  // UDEF fields should now be integrated as columns in the main table
  assert.ok(!preview.tables.some(t => t.physicalTableName === "udcontactsmall"), "Should not have separate udcontactsmall table");
  assert.ok(!preview.tables.some(t => t.physicalTableName === "udcontactlarge"), "Should not have separate udcontactlarge table");

  const contact = preview.tables.find((table) => table.physicalTableName === "contact");
  assert.ok(contact, "Expected contact table.");
  assert.ok(contact.columns.includes("customerCategory"), "Expected UDEF field as column");
  assert.ok(contact.columns.includes("Acme.CustomProgid"), "Expected UDEF field as column");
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

  // UDEF fields should now be integrated as columns in the main table
  assert.ok(!preview.tables.some(t => t.physicalTableName === "udcontactsmall"), "Should not have separate udcontactsmall table");

  const contact = preview.tables.find((table) => table.physicalTableName === "contact");
  assert.ok(contact, "Expected contact table.");
  assert.ok(contact.columns.includes("CustomTextProgId"), "Expected custom key name as UDEF column in contact table");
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

  // UDEF fields should now be integrated as columns in the main contact table
  assert.ok(!preview.tables.some(t => t.physicalTableName === "udcontactsmall"), "Should not have separate udcontactsmall table");
  assert.ok(contact.columns.includes("MyUserDefinedField1"), "Expected UDEF field as column in contact");
  assert.ok(!contact.columns.includes("MyUserDefinedField1:org"));
  assert.ok(!contact.columns.includes("MyUserDefinedField1:DisplayText"));
  assert.ok(!contact.columns.includes("MyUserDefinedField1:DisplayTooltip"));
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

  const saleCoreRows = saleRows.map((row) => ({
    sale_id: row.sale_id,
    heading: row.heading,
    associate_id: row.associate_id,
    contact_id: row.contact_id,
    person_id: row.person_id,
    project_id: row.project_id,
    status: row.status,
    saledate: row.saledate,
    amount: row.amount,
    probability: row.probability,
    x_margin: row.x_margin,
    x_team_id: row.x_team_id
  }));

  assert.deepEqual(saleCoreRows, [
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

  // UDEF fields should now be integrated as columns in the main table
  assert.ok(!preview.tables.some(t => t.physicalTableName === "udsalesmall"), "Should not have separate udsalesmall table");
  assert.ok(saleTable.columns.includes("DealStage"), "Expected UDEF field as column in sale table");
  assert.ok(saleTable.columns.includes("MyCustomProgId"), "Expected UDEF field as column in sale table");
  assert.ok(!saleTable.columns.includes("DealStage:DisplayText"));
  assert.ok(!saleTable.columns.includes("MyCustomProgId:org"));

  const payload = mapper.toUpsertPayload(preview);
  const salePayload = payload.find((table) => table.tableName === "sale");
  assert.ok(salePayload, "Expected sale payload.");
  assert.ok(!payload.some(t => t.tableName === "udsalesmall"), "Should not have separate udsalesmall in payload");
  assert.equal(salePayload.data.length, 2);
  // UDEF columns should be included in upsert payload
  assert.ok(salePayload.columns.includes("DealStage"), "Expected UDEF column in payload");
  assert.ok(salePayload.columns.includes("MyCustomProgId"), "Expected UDEF column in payload");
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

test("contact child mappings project values into extract-schema columns", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 42,
    name: "Projection Co",
    emails: [{ value: "projection@example.com" }],
    urls: [{ value: "https://projection.example.com" }],
    phones: [{ value: "+47 22 00 42" }],
    faxes: [{ value: "+47 22 00 43" }],
    address: {
      street: {
        address1: "Storgata 42",
        city: "Oslo",
        zipcode: "0101"
      },
      wgs84Latitude: 59.91,
      wgs84Longitude: 10.75
    }
  }], "upsert");

  const emailTable = preview.tables.find((table) => table.physicalTableName === "email");
  assert.ok(emailTable, "Expected email table.");
  const emailRow = Object.fromEntries(emailTable.columns.map((col, idx) => [col, emailTable.rows[0].values[idx]]));
  assert.equal(emailRow.contact_id, "42");
  assert.equal(emailRow.person_id, "0");
  assert.equal(emailRow.email_address, "projection@example.com");

  const urlTable = preview.tables.find((table) => table.physicalTableName === "url");
  assert.ok(urlTable, "Expected url table.");
  const urlRow = Object.fromEntries(urlTable.columns.map((col, idx) => [col, urlTable.rows[0].values[idx]]));
  assert.equal(urlRow.contact_id, "42");
  assert.equal(urlRow.url_address, "https://projection.example.com");

  const phoneTable = preview.tables.find((table) => table.physicalTableName === "phone");
  assert.ok(phoneTable, "Expected phone table.");
  const phoneRows = phoneTable.rows.map((row) => Object.fromEntries(phoneTable.columns.map((col, idx) => [col, row.values[idx]])));
  const phoneNumbers = phoneRows.map((row) => row.phone).sort();
  const phoneTypes = phoneRows.map((row) => row.ptype_idx).sort();

  assert.deepEqual(phoneNumbers, ["+47 22 00 42", "+47 22 00 43"].sort());
  assert.deepEqual(phoneTypes, ["2", "4"].sort());
  assert.ok(phoneRows.every((row) => row.owner_id === "42"));

  const addressTable = preview.tables.find((table) => table.physicalTableName === "address");
  assert.ok(addressTable, "Expected address table.");
  const addressRow = Object.fromEntries(addressTable.columns.map((col, idx) => [col, addressTable.rows[0].values[idx]]));

  assert.equal(addressRow.owner_id, "42");
  assert.equal(addressRow.address1, "Storgata 42");
  assert.equal(addressRow.wgs84latitude, "59.91");
  assert.equal(addressRow.wgs84longitude, "10.75");
});

test("shared phone table preserves contact and person extract projections", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("contact", [{
    contactId: 7,
    name: "Shared Phone Co",
    phones: [{ value: "+47 10 00 01" }],
    persons: [{
      personId: 99,
      contact: { contactId: 7 },
      firstname: "P",
      lastname: "One",
      privatePhones: [{ value: "+47 99 00 01" }]
    }]
  }], "upsert");

  const phoneTable = preview.tables.find((table) => table.physicalTableName === "phone");
  assert.ok(phoneTable, "Expected merged phone table.");
  assert.equal(phoneTable.rows.length, 2);
  assert.ok(phoneTable.sourceTableNames.includes("contact.phone"));
  assert.ok(phoneTable.sourceTableNames.includes("person.phone"));

  const rows = phoneTable.rows.map((row) => Object.fromEntries(phoneTable.columns.map((col, idx) => [col, row.values[idx]])));
  const byPhone = new Map(rows.map((row) => [row.phone, row]));

  assert.equal(byPhone.get("+47 10 00 01")?.owner_id, "7");
  assert.equal(byPhone.get("+47 10 00 01")?.ptype_idx, "2");
  assert.equal(byPhone.get("+47 99 00 01")?.owner_id, "99");
  assert.equal(byPhone.get("+47 99 00 01")?.ptype_idx, "9");
});

test("person root table includes audit trail housekeeping columns", () => {
  const mapper = createDefaultMapper();

  const preview = mapper.mapEntities("person", [{
    personId: 101,
    contact: { contactId: 202 },
    firstname: "Ada",
    lastname: "Lovelace",
    customFields: {
      x_segment: "R&D"
    }
  }], "upsert");

  const personTable = preview.tables.find((table) => table.physicalTableName === "person");
  assert.ok(personTable, "Expected person table.");

  assert.ok(personTable.columns.includes("registered"));
  assert.ok(personTable.columns.includes("registered_associate_id"));
  assert.ok(personTable.columns.includes("updated"));
  assert.ok(personTable.columns.includes("updated_associate_id"));
  assert.ok(personTable.columns.includes("updatedCount"));

  assert.ok(personTable.columns.includes("rank"));
  assert.ok(personTable.columns.includes("country_id"));
  assert.ok(personTable.columns.includes("business_idx"));
  assert.ok(personTable.columns.includes("category_idx"));
  assert.ok(personTable.columns.includes("person_number"));

  assert.ok(personTable.columns.includes("x_segment"));
});

test("migrated entities expose expected root schema columns", () => {
  const mapper = createDefaultMapper();

  const cases = [
    {
      entityType: "associate",
      payload: { associateId: 0, personId: 1, name: "assoc", groupIdx: 1, type: 1, deleted: false },
      table: "associate",
      expectedColumns: ["associate_id", "person_id", "name", "registered", "updated", "updatedCount"]
    },
    {
      entityType: "appointment",
      payload: {
        appointmentId: 0,
        title: "Meet",
        associate: { associateId: 1 },
        contact: { contactId: 1 },
        person: { personId: 1 },
        project: { projectId: 1 },
        completed: 1
      },
      table: "appointment",
      expectedColumns: ["appointment_id", "title", "start_date", "registered", "updated", "updatedCount"]
    },
    {
      entityType: "document",
      payload: {
        documentId: 0,
        header: "Doc",
        name: "doc.txt",
        associate: { associateId: 1 },
        contact: { contactId: 1 },
        person: { personId: 1 },
        project: { projectId: 1 },
        sale: { saleId: 1 },
        completed: 0
      },
      table: "document",
      expectedColumns: ["document_id", "header", "date", "registered", "updated", "updatedCount"]
    },
    {
      entityType: "project",
      payload: {
        projectId: 0,
        name: "Project",
        projectNumber: "P-1",
        associate: { associateId: 1 },
        projectStatus: { id: 1 },
        projectType: { id: 1 },
        completed: false
      },
      table: "project",
      expectedColumns: ["project_id", "project_number", "status_id", "registered", "updated", "updatedCount"]
    },
    {
      entityType: "project-member",
      payload: {
        projectmemberId: 0,
        projectId: 0,
        personId: 5,
        contactId: 6,
        projectMemberTypeId: 1,
        comment: "Member"
      },
      table: "projectmember",
      expectedColumns: ["projectmember_id", "project_id", "person_id", "contact_id", "projectmember_type_id"]
    },
    {
      entityType: "sale",
      payload: {
        saleId: 0,
        heading: "Sale",
        associate: { associateId: 1 },
        contact: { contactId: 1 },
        person: { personId: 1 },
        project: { projectId: 1 },
        status: 1,
        amount: 10,
        probability: 50
      },
      table: "sale",
      expectedColumns: ["sale_id", "heading", "amount", "registered", "updated", "updatedCount"]
    },
    {
      entityType: "selection",
      payload: {
        selectionId: 0,
        name: "Selection",
        associate: { associateId: 1 },
        selectionType: 0,
        targetTableNumber: 7,
        targetTableName: "contact",
        completed: false
      },
      table: "selection",
      expectedColumns: ["selection_id", "target_table_name", "registered", "updated", "updatedCount"]
    },
    {
      entityType: "ticket",
      payload: {
        ticketId: 0,
        title: "Ticket",
        ownedBy: { associateId: 1 },
        person: { personId: 1 },
        category: { ticketCategoryId: 1 },
        priority: { ticketPriorityId: 1 },
        status: { ticketStatusId: 1 },
        baseStatus: 1,
        origin: 0
      },
      table: "ticket",
      expectedColumns: ["ticket_id", "title", "deadline", "registered", "updated", "updatedCount"]
    }
  ];

  for (const scenario of cases) {
    const preview = mapper.mapEntities(scenario.entityType, [scenario.payload], "upsert");
    const rootTable = preview.tables.find((table) => table.physicalTableName === scenario.table);
    assert.ok(rootTable, `Expected ${scenario.table} table for ${scenario.entityType}`);
    for (const col of scenario.expectedColumns) {
      assert.ok(rootTable.columns.includes(col), `Expected ${scenario.entityType} root columns to include ${col}`);
    }
  }
});
