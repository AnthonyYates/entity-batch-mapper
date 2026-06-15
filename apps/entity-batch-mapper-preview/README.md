# Entity Batch Mapper Preview

CLI preview app for `@superoffice/entity-batch-mapper`.

It can:

- load sample entities from generated test data or from `@superoffice/webapi`
- map entities with `insert`, `upsert`, or both modes in one run
- print preview batches, payload batches, or both
- optionally suppress full output and print a compact summary

## Prerequisites

- Node.js and npm
- Workspace dependencies installed

## Getting Started

From the workspace root:

```bash
cd /Users/tony/SuperOffice/CodeProjects/EntityToTables
npm install
npm run build
```

Run preview from workspace root:

```bash
npm run preview -- --help
```

Or run directly from the app folder:

```bash
cd apps/entity-batch-mapper-preview
npm run build
npm run preview -- --help
```

## Basic Usage

```bash
npm run preview -- --entity <type> --count <n> --mode <insert|upsert|both>
```

Short positional form:

```bash
npm run preview -- <type> [count] [insert|upsert|both]
```

## Supported Entities

- `associate`
- `appointment`
- `contact`
- `document`
- `person`
- `project`
- `sale`
- `selection`
- `ticket`

List them from CLI:

```bash
npm run preview -- --list-entities
```

## Key Options

- `--source <generated|webapi>`: where entities are loaded from (default: `generated`)
- `--entity <type>`: entity type to map
- `--count <n>`: number of entities to map (default: `3`)
- `--mode <insert|upsert|both>`: mapper execution mode (default: `both`)
- `--output <preview|payload|both>`: output section to include (default: `both`)
- `--print <true|false>`: print full JSON or summary only (default: `true`)
- `--all-examples`: one example for each supported entity
- `--input <path>`: load entities from a JSON array file (generated source flow)

WebApi options:

- `--base-url` or `--webapi-base-url`: SuperOffice base URL (required for `--source webapi`)
- `--webapi-auth <none|password|ticket|token>` (default: `none`)
- `--username`, `--password` for `password`
- `--ticket` for `ticket`
- `--token` for `token`
- `--app-token` optional SO-AppToken header value
- `--associate-id <n>` starting ID for loading associate entities (default: `1`)

## Examples

### 1. Generated contact sample, both insert and upsert payloads

```bash
npm run preview -- --entity contact --count 1 --mode both --output payload --print true
```

### 2. Generated sale sample, preview + payload, compact summary only

```bash
npm run preview -- --entity sale --count 1 --mode both --output both --print false
```

### 3. All generated entity examples in one run

```bash
npm run preview -- --all-examples --source generated --mode both --output both
```

### 4. All entity examples loaded from WebApi using SOTicket

```bash
npm run preview -- --source webapi --all-examples --base-url https://your-superoffice.example --webapi-auth ticket --ticket YOUR_TICKET --mode both --output both --print true
```

### 5. Single WebApi entity with username/password auth

```bash
npm run preview -- --source webapi --entity person --count 1 --base-url https://your-superoffice.example --webapi-auth password --username YOUR_USER --password YOUR_PASSWORD --mode both --output both
```

### 6. Single WebApi entity with bearer token auth

```bash
npm run preview -- --source webapi --entity project --count 1 --base-url https://your-superoffice.example --webapi-auth token --token YOUR_BEARER_TOKEN --mode upsert --output payload
```

## Output Shape

Top-level output includes:

- `options`
- `entityType` and `inputEntityCount` (single-entity run) or `results` (`--all-examples`)
- `insert` section when `--mode insert` or `--mode both`
- `upsert` section when `--mode upsert` or `--mode both`

Each `insert`/`upsert` section may contain:

- `preview` (when `--output preview` or `--output both`)
- `payload` (when `--output payload` or `--output both`)

## Troubleshooting

- Error: `--base-url is required for webapi configuration.`
  - Add `--base-url <your-superoffice-url>` when using `--source webapi`.

- Auth validation errors (username/password, ticket, token)
  - Provide all required auth flags for the selected `--webapi-auth` mode.

- Want less console output
  - Use `--print false` to print only a compact completion summary.

## Notes

- `--source generated` uses sample data from `@superoffice/entity-batch-mapper-test-data`.
- `--source webapi` loads entities through SuperOffice WebApi agent methods.
- `associate` WebApi loading uses `getAssociateAsync` and increments from `--associate-id` for `--count > 1`.
