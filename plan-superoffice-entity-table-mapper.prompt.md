## Plan: SuperOffice Entity Table-Mapper Library

Build a TypeScript library that turns SuperOffice entity objects into a normalized table graph and then into table batches that can be sent to the SuperOffice MassOperations / DatabaseTable API for insert and upsert operations. The first version should support all main entities, recursively expand supported relationships, and explicitly handle special cases such as UDEF, extratables, and system-table exclusions.

**Steps**
1. Establish the mapping contract and source of truth.
   - Use the C# entity contracts in `ApiServices/Source/SuperOffice.Services.Versioned.Contract/...` as the field-level input model.
   - Use the corresponding implementation classes in `Server/Source/SuperOffice.Services.Implementation/BL/...` as the behavioral source for defaults, lookup resolution, and relationship handling.
   - Validate naming and table conventions against the database docs pages for getting started, main tables, naming conventions, super office view of the world, and special tables.
   - Build a canonical inventory of the main entities to support first, keyed by entity name and main table name.

2. Define the TypeScript output model and internal graph model.
   - Create a normalized intermediate representation that captures entities, table names, columns, rows, keys, FK links, and source metadata.
   - Create a final batch model compatible with MassOperations / DatabaseTable usage: per-table column arrays, row arrays, and key metadata for insert and upsert.
   - Enforce the Mass Operations shape rules: the columns array and each row array must have the same length, rows are ordered by the library, and every emitted row must already be string-formatted for transport.
   - Keep the graph and batch outputs separate so the library can be used both for inspection/debugging and for API submission.

3. Derive mapping rules per entity family.
   - For each main entity, define how scalar properties map to the main table.
   - For direct lookup properties such as Business, Category, Country, Associate, map to their foreign-key columns and preserve the value-resolution rules seen in the C# implementation.
   - For collection properties such as Emails, Urls, Phones, Faxes, and Persons, define separate table batches with the correct owning key back to the parent row.
   - Add recursion controls so nested entities can be expanded where their own table mappings are known, while preventing cycles.

4. Implement a schema-aware mapper and registry.
   - Add a registry of entity specifications that maps entity type names to table metadata, column metadata, relationship metadata, and formatters.
   - Add reusable converters for primitives, nullable values, dates, booleans, identifiers, list values, and string formatting expected by MassOperations, including `CultureDataFormatter`-style output for non-string values.
   - Make the mapper deterministic in table order, column order, and row ordering so generated batches are stable and testable.

5. Handle special and edge-case behavior explicitly.
   - Support UDEF-related columns and extra field materialization in a dedicated path rather than treating them as regular scalar columns.
   - For Insert, do not emit a primary-key column for extra tables; built-in tables may omit the primary key or pass `0` to request sequence assignment.
   - For Upsert, emit the primary-key column as a key when needed, but keep UDEF tables on `NoChange`/`deleteUnmatched = false` so the library does not generate unsupported destructive operations.
   - When targeting UDEF tables, emit ProgID-style column names where required and keep each upsert constrained to one UDEF table shape at a time.
   - Exclude or quarantine truly special/system tables that should not be produced for normal entity export.
   - Document any fields that are only meaningful in save-time defaults or server-side repair logic, so the library does not silently invent values.

6. Build the verification suite around real entity examples.
   - Start with ContactEntity as the reference specimen because it exercises lookup fields, direct child collections, and nested person expansion.
   - Add fixtures for at least one additional main entity from a different shape, such as DocumentEntity or SelectionEntity, to validate the registry design is not contact-specific.
   - Verify both the normalized graph output and the final table batch output against expected snapshots.
   - Include round-trip style checks where feasible: entity -> table graph -> table batches -> MassOperations-shaped insert/upsert payload.

7. Package the TypeScript library for reuse.
   - Add a minimal project scaffold in the TypeScript workspace under `CodeProjects/EntityToTables` or the agreed package location.
   - Publish the npm package as `@superoffice/entity-batch-mapper`.
   - Expose a small public API centered on `mapEntity`, `mapEntities`, `toInsertPayload`, `toUpsertPayload`, and batch/graph output types.
   - Document supported entities, unsupported special cases, the insert/upsert constraints, and the contract for relationship expansion.

**Relevant files**
- `ApiServices/Source/SuperOffice.Services.Versioned.Contract/Services88/Contact/ContactEntity.cs` — primary example of entity shape and related collection properties.
- `Server/Source/SuperOffice.Services.Implementation/BL/ContactEntityImplementation.cs` — reference for defaults, FK resolution, and how child collections are treated.
- `Server/Source/SuperOffice.Services.Implementation/BL/DocumentEntityImplementation.cs` — secondary entity pattern for cross-checking mapping design.
- `Server/Source/SuperOffice.Services.Implementation/BL/MassOperations.cs` — the MassOperations wrapper and payload contract to target.
- `Server/Source/SuperOffice.Services/Agents/IDatabaseTableAgent.cs` — higher-level database-table API contract.
- `Server/Source/SoDataBase/CRM/Rows/gen/*` — row definitions for verifying actual table and column names.
- `docs.superoffice.com/en/database/getting-started/*` — naming conventions, main tables, super office worldview, and special-table rules.
- `CodeProjects/EntityToTables` — target location for the TypeScript library scaffold.

**Verification**
1. Create entity-specific fixtures and confirm the generated table batches match the expected table/column layout for ContactEntity.
2. Cross-check at least one generated mapping against the C# implementation behavior for defaulting and FK resolution.
3. Validate that special cases are either correctly mapped or explicitly excluded, with tests covering UDEF and nested collection handling.
4. If a TypeScript scaffold is created, run the package’s typecheck and unit test suite on the mapper slice before broadening to more entities.

**Decisions**
- Scope starts with all main entities, not just ContactEntity.
- Relationship handling is recursive, but only for known mappings and with cycle protection.
- The library should emit both a normalized intermediate graph and final table batches.
- Repository implementation plus SuperOffice docs are both sources of truth.
- UDEF and special-table behavior should be part of the first version, not deferred.
- The library is structure-only: it prepares insert/upsert table payloads and does not implement broader CRUD behavior.

**Further Considerations**
1. Confirm whether the TypeScript library should be source-generated from the C# metadata, or hand-authored from extracted mappings with tests acting as the guardrail.
2. Confirm whether the batch output should be shaped exactly like the DatabaseTableAgent payload contract, or remain a library-specific structure that only becomes agent-shaped at the integration boundary.
3. Confirm whether contact-related child tables should be emitted in strict parent-first order or grouped by dependency tier for the eventual MassOperations call sequence.
4. Confirm whether insert and upsert should share one canonical table-plan model, or whether upsert needs a separate key-aware representation to reflect UDEF and match-criteria rules.
