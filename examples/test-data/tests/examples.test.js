import test from "node:test";
import assert from "node:assert/strict";

import {
  ROOT_ENTITY_TYPES,
  createAllEntityExamples,
  createEntityExamples,
} from "../dist/index.js";

test("createEntityExamples returns one example for each root entity", () => {
  const examples = createEntityExamples();

  for (const entityType of ROOT_ENTITY_TYPES) {
    const sample = examples[entityType];
    assert.ok(sample, `Expected example for ${entityType}`);
    assert.equal(sample.entityType, entityType);
    assert.ok(sample.payload && typeof sample.payload === "object");
  }
});

test("createAllEntityExamples returns a full ordered example set", () => {
  const examples = createAllEntityExamples();

  assert.equal(examples.length, ROOT_ENTITY_TYPES.length);
  assert.deepEqual(
    examples.map((sample) => sample.entityType),
    [...ROOT_ENTITY_TYPES]
  );
});
