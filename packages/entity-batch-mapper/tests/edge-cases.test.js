import assert from "node:assert/strict";
import test from "node:test";
import { EntityBatchMapper } from "../dist/mapper.js";
import { createContactEntitySpec } from "../dist/specs/contact.js";

test("udef key colliding with a base column is ignored so the base value wins", () => {
  const mapper = new EntityBatchMapper().register(createContactEntitySpec());
  const contact = {
    contactId: 7,
    name: "Real Name",
    customFields: {
      name: "Hijacked Name", // collides with the base `name` column
      progIdX: "udef-value",
    }
  };

  const preview = mapper.mapEntity("contact", contact, "upsert");
  const contactTable = preview.tables.find((t) => t.physicalTableName === "contact");

  // The colliding key must not become a UDEF column.
  assert(!contactTable.udefColumns.includes("name"), "collision must not produce a udef column");
  assert(contactTable.udefColumns.includes("progIdX"), "non-colliding udef key remains");

  // The base value must be preserved, not overwritten by the udef value.
  const nameIndex = contactTable.columns.indexOf("name");
  assert.equal(contactTable.rows[0].values[nameIndex], "Real Name");
});

test("preview exposes explicit base and udef column partitions", () => {
  const mapper = new EntityBatchMapper().register(createContactEntitySpec());
  const contact = {
    contactId: 1,
    name: "C",
    customFields: { progIdA: "a", x_extra: "e" }
  };

  const preview = mapper.mapEntity("contact", contact, "upsert");
  const contactTable = preview.tables.find((t) => t.physicalTableName === "contact");

  assert(contactTable.baseColumns.includes("contact_id"), "base columns are populated");
  assert(contactTable.udefColumns.includes("progIdA"), "udef columns are populated");
  assert(!contactTable.udefColumns.includes("x_extra"), "x_ extras are not udef columns");
  assert(contactTable.columns.includes("x_extra"), "x_ extras remain in the column set");
});

test("sparse udef keys across a batch produce a unioned column set with blank fills", () => {
  const mapper = new EntityBatchMapper().register(createContactEntitySpec());
  const contacts = [
    { contactId: 1, name: "A", customFields: { progA: "1" } },
    { contactId: 2, name: "B", customFields: { progB: "2" } },
  ];

  const preview = mapper.mapEntities("contact", contacts, "upsert");
  const contactTable = preview.tables.find((t) => t.physicalTableName === "contact");

  assert(contactTable.columns.includes("progA"), "first entity udef column present");
  assert(contactTable.columns.includes("progB"), "second entity udef column present");

  const idxA = contactTable.columns.indexOf("progA");
  const idxB = contactTable.columns.indexOf("progB");

  // Row 0 has progA but not progB; row 1 is the reverse. Missing cells are blank.
  assert.equal(contactTable.rows[0].values[idxA], "1");
  assert.equal(contactTable.rows[0].values[idxB], "");
  assert.equal(contactTable.rows[1].values[idxA], "");
  assert.equal(contactTable.rows[1].values[idxB], "2");
});

test("registering the same entity type twice throws", () => {
  const mapper = new EntityBatchMapper().register(createContactEntitySpec());
  assert.throws(
    () => mapper.register(createContactEntitySpec()),
    /already registered/i
  );
});

test("registering a spec whose key is not a declared column throws", () => {
  const mapper = new EntityBatchMapper();
  assert.throws(
    () =>
      mapper.register({
        entityType: "broken",
        tableName: "broken",
        columns: ["id"],
        keys: ["missing_key"],
        extractRows: () => [{ id: 1 }],
      }),
    /key column 'missing_key'/i
  );
});

test("insert excludes udef columns while keeping x_ extras", () => {
  const mapper = new EntityBatchMapper().register(createContactEntitySpec());
  const contact = {
    contactId: 1,
    name: "C",
    customFields: { progIdA: "a", x_extra: "e" }
  };

  const preview = mapper.mapEntity("contact", contact, "insert");
  const [contactInsert] = mapper.toInsertPayload(preview).filter((p) => p.tableName === "contact");

  assert(!contactInsert.columns.includes("progIdA"), "udef column excluded from insert");
  assert(contactInsert.columns.includes("x_extra"), "x_ extra retained in insert");
});
