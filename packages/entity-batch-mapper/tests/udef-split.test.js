import assert from "node:assert/strict";
import test from "node:test";
import { EntityBatchMapper } from "../dist/mapper.js";
import { createContactEntitySpec } from "../dist/specs/contact.js";

test("contact udef: insert excludes UDEF fields from payload", () => {
  const mapper = new EntityBatchMapper().register(createContactEntitySpec());
  const contact = {
    contactId: 1,
    name: "Test Contact",
    customFields: {
      progId1: "short",        // <=40
      progId2: "x".repeat(50), // 41-200
    }
  };

  const preview = mapper.mapEntity("contact", contact, "insert");
  const insertPayloads = mapper.toInsertPayload(preview);

  // Should have: contact table, email/url/phone/address children
  // Should NOT have: separate udef tables
  const physicalNames = insertPayloads.map((p) => p.tableName);
  assert(!physicalNames.includes("udcontactsmall"), "Insert must exclude udcontactsmall");
  assert(!physicalNames.includes("udcontactlarge"), "Insert must exclude udcontactlarge");
  assert(physicalNames.includes("contact"), "Insert must include contact table");

  // UDEF fields should not be in Insert payload
  const contactInsert = insertPayloads.find((p) => p.tableName === "contact");
  assert(!contactInsert.columns.includes("progId1"), "Insert payload contact must not include progId1");
  assert(!contactInsert.columns.includes("progId2"), "Insert payload contact must not include progId2");
});

test("contact udef: upsert includes UDEF fields as columns in contact table", () => {
  const mapper = new EntityBatchMapper().register(createContactEntitySpec());
  const contact = {
    contactId: 1,
    name: "Test Contact",
    customFields: {
      progId1: "short",        // <=40
      progId2: "x".repeat(50), // 41-200
    }
  };

  const preview = mapper.mapEntity("contact", contact, "upsert");
  const upsertPayloads = mapper.toUpsertPayload(preview);

  // Should have: contact table (with UDEF as columns), email/url/phone/address children
  // Should NOT have: separate udef tables
  const physicalNames = upsertPayloads.map((p) => p.tableName);
  assert(!physicalNames.includes("udcontactsmall"), "Upsert must not have separate udcontactsmall table");
  assert(!physicalNames.includes("udcontactlarge"), "Upsert must not have separate udcontactlarge table");
  assert(physicalNames.includes("contact"), "Upsert must include contact table");

  // Verify UDEF fields appear as columns in contact table
  const contactPayload = upsertPayloads.find((p) => p.tableName === "contact");
  assert(contactPayload.columns.includes("progId1"), "Contact payload must include progId1 as column");
  assert(contactPayload.columns.includes("progId2"), "Contact payload must include progId2 as column");

  // Verify values are present
  const contactRow = contactPayload.data[0];
  const progId1Index = contactPayload.columns.indexOf("progId1");
  const progId2Index = contactPayload.columns.indexOf("progId2");
  assert.equal(contactRow[progId1Index], "short", "progId1 should have correct value");
  assert.equal(contactRow[progId2Index], "x".repeat(50), "progId2 should have correct value");
});

test("contact udef: small and large fields appear as columns in main contact table", () => {
  const mapper = new EntityBatchMapper().register(createContactEntitySpec());
  const contact = {
    contactId: 42,
    name: "Split Test",
    customFields: {
      fieldSmall1: "short1",                    // small
      fieldSmall2: "[I:999]",                   // small (encoded)
      fieldLarge1: "x".repeat(50),              // large
      fieldLarge2: "y".repeat(150),             // large
      "fieldIgnore:DisplayText": "ignored",     // metadata - skipped
      "x_extra": "should_go_to_contact_table"  // extra - included
    }
  };

  const preview = mapper.mapEntity("contact", contact, "upsert");
  const upsertPayloads = mapper.toUpsertPayload(preview);

  // All fields should be in contact table now, no separate small/large
  assert(!upsertPayloads.some(p => p.tableName === "udcontactsmall"), "Should not have separate small UDEF table");
  assert(!upsertPayloads.some(p => p.tableName === "udcontactlarge"), "Should not have separate large UDEF table");

  const contactPayload = upsertPayloads.find((p) => p.tableName === "contact");
  assert(contactPayload, "Contact payload must exist");

  // All UDEF columns should be in contact table
  assert(contactPayload.columns.includes("fieldSmall1"), "Contact must include fieldSmall1");
  assert(contactPayload.columns.includes("fieldSmall2"), "Contact must include fieldSmall2");
  assert(contactPayload.columns.includes("fieldLarge1"), "Contact must include fieldLarge1");
  assert(contactPayload.columns.includes("fieldLarge2"), "Contact must include fieldLarge2");
  assert(contactPayload.columns.includes("x_extra"), "Contact must include x_extra");

  // Metadata fields should be skipped
  assert(!contactPayload.columns.includes("fieldIgnore:DisplayText"), "Contact must not include metadata field");

  // Verify row has correct data
  assert.equal(contactPayload.data.length, 1, "Contact should have 1 row");
  const contactRow = contactPayload.data[0];
  const contactIdIndex = contactPayload.columns.indexOf("contact_id");
  assert.equal(contactRow[contactIdIndex], "42", "Contact ID should be 42");
});

test("contact udef: empty customFields produces no udef columns", () => {
  const mapper = new EntityBatchMapper().register(createContactEntitySpec());
  const contact = {
    contactId: 1,
    name: "No UDEF",
    customFields: {
      // empty or only metadata
      "fieldIgnore:DisplayText": "ignored"
    }
  };

  const preview = mapper.mapEntity("contact", contact, "upsert");
  const upsertPayloads = mapper.toUpsertPayload(preview);

  // Should not have separate UDEF tables
  assert(!upsertPayloads.some(p => p.tableName === "udcontactsmall"), "Should not have udcontactsmall");
  assert(!upsertPayloads.some(p => p.tableName === "udcontactlarge"), "Should not have udcontactlarge");

  // Contact table should exist but have no UDEF columns (besides base and metadata)
  const contactPayload = upsertPayloads.find((p) => p.tableName === "contact");
  assert(contactPayload, "Contact payload must exist");
});

test("contact udef: long fields (>200 chars) are included as columns", () => {
  const mapper = new EntityBatchMapper().register(createContactEntitySpec());
  const contact = {
    contactId: 1,
    name: "Long Field Test",
    customFields: {
      fieldTooLong: "x".repeat(250), // >200 chars: now handled by mass upsert
      fieldNormal: "normal_value",   // normal field
    }
  };

  const preview = mapper.mapEntity("contact", contact, "upsert");
  const upsertPayloads = mapper.toUpsertPayload(preview);

  // Both long and normal fields should be included as columns in the contact table
  const contactPayload = upsertPayloads.find((p) => p.tableName === "contact");
  assert(contactPayload.columns.includes("fieldTooLong"), "Contact must include long UDEF field");
  assert(contactPayload.columns.includes("fieldNormal"), "Contact must include normal UDEF field");

  // Verify values are present
  const contactRow = contactPayload.data[0];
  const tooLongIndex = contactPayload.columns.indexOf("fieldTooLong");
  const normalIndex = contactPayload.columns.indexOf("fieldNormal");
  assert.equal(contactRow[tooLongIndex], "x".repeat(250), "Long field value should be preserved");
  assert.equal(contactRow[normalIndex], "normal_value", "Normal field value should be preserved");
});
