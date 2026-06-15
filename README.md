# Entity To Tables

Workspace for the `@superoffice/entity-batch-mapper` npm package.

## Packages

- `packages/entity-batch-mapper` - core mapper library.
- `packages/entity-batch-mapper-test-data` - fixture and sample-entity builders.
- `apps/entity-batch-mapper-preview` - CLI preview app for generated table batches.

## Scripts

- `npm run build` - build all workspace packages.
- `npm run typecheck` - run TypeScript checks across the workspace.
- `npm run test` - run package tests.
- `npm run preview` - run the preview app.

## Preview Usage

Run from workspace root:

```bash
npm run build
npm run preview -- --entity contact --count 10 --mode insert
```

Preview arbitrary entities from a JSON file:

```bash
npm run preview -- --entity contact --mode upsert --input ./sample-entities.json
```

`sample-entities.json` must be an array of objects.

Minimal contact sample:

```json
[
	{
		"contactId": 0,
		"name": "Acme AS",
		"country": { "countryId": 220 },
		"business": { "id": 3 },
		"category": { "id": 1 },
		"emails": [{ "value": "sales@acme.example" }],
		"urls": [{ "value": "https://acme.example" }],
		"phones": [{ "value": "+47 22 00 01" }],
		"faxes": [{ "value": "+47 23 00 01" }]
	}
]
```

The preview output includes both a `preview` graph and final Mass Operations payload arrays (`columns`, `data`, and `keys` for upsert).

The default mapper includes:
- Contact main-table mapping.
- Recursive Contact -> Person expansion.
- Harmonized shared `email` and `phone` table projections for both Contact and Person rows.
- UDEF and extra (`x_`) custom fields flattened as columns on the main entity table (UDEF columns are emitted on upsert).

Each table preview includes an `executionOrder` index that can be used to apply payloads in deterministic parent-first sequence.

Each mapped table also carries:
- `tableName`: logical mapping identifier.
- `physicalTableName`: actual SuperOffice table target used in insert/upsert payloads.

The mapper package reuses entity contracts from `@superoffice/webapi` through type-only imports to avoid duplicating SuperOffice carrier definitions.