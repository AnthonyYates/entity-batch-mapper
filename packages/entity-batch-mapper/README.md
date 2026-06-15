# @superoffice/entity-batch-mapper

Map SuperOffice entities into table-oriented insert and upsert batches.

This library is useful when you need to transform entity objects (for example Contact, Person, Sale, Project) into mass operation payloads with deterministic table order.

## Features

- Built-in entity specs for associate, appointment, contact, document, person, project, project-member, sale, selection, and ticket.
- Insert and upsert payload generation.
- Recursive entity mapping (for example Contact -> Person rows).
- Physical table merge support with conflict checks.
- Optional dynamic column prefixes.
- Metadata-rich preview output before payload generation.

## Installation

Install the package and the required peer dependency.

~~~bash
npm install @superoffice/entity-batch-mapper @superoffice/webapi
~~~

## Quick Start

~~~ts
import { createDefaultMapper } from "@superoffice/entity-batch-mapper";

const mapper = createDefaultMapper();

const contacts = [
  {
    contactId: 0,
    name: "Acme AS",
    country: { countryId: 220 },
    business: { id: 3 },
    category: { id: 1 },
    emails: [{ value: "sales@acme.example" }],
    phones: [{ value: "+47 22 00 01" }]
  }
];

const preview = mapper.mapEntities("contact", contacts, "insert");
const insertPayload = mapper.toInsertPayload(preview);

console.log(preview.tables.length);
console.log(insertPayload.length);
~~~

## Core Concepts

- EntityBatchMapper: Registry + mapping engine.
- Spec: Mapping definition for one entity type.
- Preview: Rich intermediate result with graph and table rows.
- Payload: Final mass operation structure.

### Operation Mode

Used by mapEntity/mapEntities:

- insert
- upsert

### Output APIs

- mapEntities(entityType, entities, mode): returns preview.
- toInsertPayload(preview): returns insert payload arrays.
- toUpsertPayload(preview, options): returns upsert payload arrays.

## Example: Insert and Upsert from Same Input

~~~ts
import { createDefaultMapper } from "@superoffice/entity-batch-mapper";

const mapper = createDefaultMapper();

const entities = [
  {
    saleId: 0,
    heading: "Renewal 2026",
    amount: 100000,
    probability: 75
  }
];

const insertPreview = mapper.mapEntities("sale", entities, "insert");
const insertPayload = mapper.toInsertPayload(insertPreview);

const upsertPreview = mapper.mapEntities("sale", entities, "upsert");
const upsertPayload = mapper.toUpsertPayload(upsertPreview, {
  deleteUnmatched: false,
  nomatchAction: "NoChange"
});

console.log({ insertPayload, upsertPayload });
~~~

## Preview Structure

The preview contains:

- entityType
- operation
- tables: one entry per mapped table with executionOrder, columns, keys, and row values
- graph: mapped entity/table graph

Table preview fields include:

- tableName and physicalTableName
- sourceTableNames
- tableKind
- primaryKeyColumn
- executionOrder
- columns
- keys
- rows

## Upsert Options

toUpsertPayload supports:

- deleteUnmatched: boolean
- nomatchAction: NoChange | ZeroColumns | DeleteRow

## Built-in Mapper

createDefaultMapper() registers these specs:

- associate
- appointment
- person
- contact
- document
- sale
- project-member
- project
- selection
- ticket

## Extending with Custom Specs

You can register your own specs using EntityBatchMapper and helper functions.

~~~ts
import {
  EntityBatchMapper,
  defineEntitySpec
} from "@superoffice/entity-batch-mapper";

type MyEntity = {
  id: number;
  name: string;
};

const mySpec = defineEntitySpec<MyEntity>({
  entityType: "my-entity",
  tableName: "my_table",
  physicalTableName: "my_table",
  columns: ["id", "name"],
  keys: ["id"],
  extractRows: (entity) => [
    {
      id: entity.id,
      name: entity.name
    }
  ]
});

const mapper = new EntityBatchMapper().register(mySpec);
~~~

To opt a spec into dynamic columns from `customFields`, set
`dynamicColumnPrefixes` (for `x_`-style extras) and/or `includeUdefColumns`
(for user-defined fields):

~~~ts
const mySpec = defineEntitySpec<MyEntity>({
  entityType: "my-entity",
  tableName: "my_table",
  physicalTableName: "my_table",
  columns: ["id", "name"],
  keys: ["id"],
  dynamicColumnPrefixes: ["x_"], // x_ keys become extra columns
  includeUdefColumns: true,      // remaining non-x_ keys become UDEF columns
  extractRows: (entity) => [
    {
      id: entity.id,
      name: entity.name,
      ...pickExtraFields(entity.customFields),
      ...pickUdefFields(entity.customFields, ["id", "name"]) // base names win on collision
    }
  ]
});
~~~

## User-Defined Fields (UDEF) and CustomFields

Entity `customFields` properties are sorted into three categories. Both extra
fields and user-defined fields are written as **columns on the main entity
table** — there are no separate UDEF tables.

### 1. Extra Fields (`x_` prefix)

Keys starting with `x_` are added to the main entity table as-is.

~~~ts
customFields: {
  x_internalId: "12345"  // -> main table column "x_internalId"
}
~~~

### 2. User-Defined Fields (UDEF)

Keys that do **not** start with `x_` and are not metadata suffixes are treated as
user-defined fields. Each UDEF key becomes a column on the main entity table,
using the key as the column name and the value in the data row. Values are
preserved as-is in their native encoding (type-prefixed strings such as
`[I:123]`, `[F:3.14]`, `[D:06/19/2019]`, or plain strings of any length).

There is no small/large split and no length limit in the mapper — the mass
**Upsert** operation handles small and long values automatically on the server.

~~~ts
customFields: {
  favoriteColor: "blue",         // -> main table column "favoriteColor"
  priority: "[I:1]",             // -> main table column "priority"
  detailedDescription: "x".repeat(500)  // long values are kept verbatim
}
~~~

### 3. Metadata Fields (Ignored)

Keys ending in `:org`, `:DisplayText`, or `:DisplayTooltip` are ignored on write.

### Insert vs Upsert for UDEF

- **Insert mode**: UDEF columns are **excluded** from the payload. Only base
  columns and `x_` extras are emitted, because mass insert does not resolve
  user-defined field columns.
- **Upsert mode**: UDEF columns are **included** on the main table payload,
  alongside `x_` extras and base columns.

### Example: Contact with UDEF

~~~ts
const contact = {
  contactId: 123,
  name: "Example Inc",
  customFields: {
    // Extra field: main table column on both insert and upsert
    x_source: "import",

    // UDEF field: main table column on upsert only
    favoriteColor: "blue",

    // Encoded UDEF value: preserved verbatim
    priority: "[I:1]",

    // Long UDEF value: kept as-is (no quarantine)
    detailedDescription: "x".repeat(500),

    // Metadata: ignored on write
    "priority:DisplayText": "High"
  }
};

const mapper = createDefaultMapper();

// Insert mode: UDEF columns excluded, base + x_ extras only
const insertPreview = mapper.mapEntities("contact", [contact], "insert");
const insertPayload = mapper.toInsertPayload(insertPreview);
// contact payload columns: base columns + x_source (no favoriteColor/priority)

// Upsert mode: UDEF columns included on the main table
const upsertPreview = mapper.mapEntities("contact", [contact], "upsert");
const upsertPayload = mapper.toUpsertPayload(upsertPreview);
// contact payload columns: base columns + x_source + favoriteColor + priority + detailedDescription
~~~

### Best Practices

1. Use **Upsert mode** when you need user-defined fields persisted; **Insert
   mode** intentionally omits them.
2. Keep UDEF values in their native encoding (type-prefixed strings or plain
   strings); the mapper preserves them as-is for the database.
3. UDEF keys must not collide with the entity's base column names; a colliding
   key is treated as the base column and the custom value is ignored.


## Error Behavior

The mapper throws on invalid table output, for example:

- conflicting column definitions for merged physical tables
- empty table columns
- row length mismatch against columns
- upsert without keys
- insert payload for extra tables containing primary key column

## Development

From this package folder:

~~~bash
npm run build
npm run typecheck
npm run test
~~~

## Workspace

If you are in the EntityToTables monorepo, you can also run from workspace root:

~~~bash
npm run build
npm run test
~~~
