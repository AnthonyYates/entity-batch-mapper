# Changelog

All notable changes to this package are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- User-defined fields (UDEF) are now flattened as columns on the main entity
  table instead of being projected into separate `ud<entity>small` /
  `ud<entity>large` tables.
- UDEF columns are emitted on **upsert** payloads and excluded from **insert**
  payloads. Extra (`x_`) fields remain on both.
- Removed the value length routing (small / large / >200-char quarantine). UDEF
  values of any length are preserved verbatim; the mass upsert operation handles
  small and long values on the server.
- Specs now opt into UDEF columns explicitly via `includeUdefColumns: true`,
  replacing the implicit empty-string (`""`) wildcard in `dynamicColumnPrefixes`.
- `TableBatchPreview` now exposes required `baseColumns` and `udefColumns`
  partitions instead of the previous optional `baseColumns` /
  `dynamicColumnPrefixes` fields.
- `mergeTables` now compares and merges shared physical tables by column **set**
  (order-independent) and re-projects rows onto the target column order.

### Added

- `EntityBatchMapper.register` validates specs on registration: duplicate entity
  types and key columns missing from the column list now throw.
- `pickUdefFields` accepts an optional `reservedNames` argument so UDEF keys that
  collide with base column names are dropped (base values always win).

### Removed

- `routeUdefField` helper and the `udef-small` / `udef-large` table kinds.
- Dead `udefRole` field on child projections.


## [0.1.0]

### Added

- Initial release: `EntityBatchMapper` with built-in specs for Contact, Person,
  Sale, Project, Appointment, and Document.
- Insert and upsert payload generation with deterministic execution ordering.
- Recursive entity mapping and shared child-table projections.
