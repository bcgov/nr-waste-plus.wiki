# ADR 004: District Average Schema Design Decisions

## Status

Accepted

## Context

The District Average feature adds tables for reporting units, status events, block comments, submitters and sponsors, district average blocks, and block marks. Migration files V1.0.3__district_volume.sql and V1.1.0–V1.1.3 implement the schema, with JPA entities exposing the model to the service layer.

On 3 September 2026 the Data Architecture team reviewed the design and requested clarification on naming, constraints, validation strategy, and extensibility. Answers are grounded in the migrations, entities, evidence documents, and GitHub EPIC #625 and child issues.

The schema must be decoupled from the legacy Oracle source, support future code table adoption without migration churn, and allow service-layer evolution for status vocabularies.

## Decision

Adopt the following schema design decisions for the District Average feature.

### reporting_unit

Store `org_unit_no` as VARCHAR(3) using the 3-digit organization unit code rather than the source NUMBER(10) primary key. The Postgres database is detached from Oracle; keeping the short code preserves display capability when Oracle is unavailable.

### status_event

Make subjects mutually exclusive at the database level with a CHECK constraint:

```sql
((reporting_unit_id IS NOT NULL) <> (block_id IS NOT NULL))
```

Exactly one foreign key must be populated. `details` JSONB is nullable scaffolding for future event-specific payloads such as validation error reasons or rejection details. No code currently populates it.

Keep `status` and `event_type` as service-validated vocabularies, not DB-constrained. Accepted values are:

- status: DRAFT, SUBMITTED, HOLD, SUBMISSION_APPROVED, REJECTED, BILLING_APPROVED, ERROR, CLOSED, HOLD_VIOLATION, HOLD_OPEN_REVIEW, HOLD_UNRESPONSIVE
- event_type: Event 1 BCeID submit, Event 2 IDIR submit, Event 3 Save

Service validation permits evolution without schema migration.

### block_comment

`block_id` is mandatory; `status_event_id` is nullable. All comments are block comments. There is no reporting-unit comment table. `context` differentiates GENERAL standalone comments, SUBMISSION endorsement-tab comments, and lifecycle-transition comments when `status_event_id` is present.

### block_submitter / block_sponsor

Retain `submitter_name` as a denormalized display name from BCeID/IDIR alongside structured `first_name`/`last_name` form fields added in V1.1.3. `submitter_name` is read-only identity provider data; `first_name`/`last_name` are user-entered endorsement fields.

`licence_no` is the professional forester licence number RPF/RFT, VARCHAR(128), service-validated.

### district_average_block

BEC data is user-selected via backend reference code endpoints:

- GET /api/codes/block/bec-zones
- GET /api/codes/block/bec-subvariants
- GET /api/codes/block/harvest-status
- GET /api/codes/block/maturities
- GET /api/codes/block/benchmark-zones

Source: 2026 Provincial Waste Manual and Timber Pricing Branch BEC mapping. BEC selection applies to Interior blocks only; Coast blocks have no BEC.

Defer code table creation for `benchmark_zone`, `maturity`, `harvest_status_code`, `bec_zone`, and `bec_subvariant`. Rationale: legacy Forest Code Table Refresh Process does not fit the new application; a holistic code table strategy should be addressed during a broader schema migration. Current approach uses service-layer validation and CHECK constraints.

### block_mark

Defer code tables for `mark_type` and `validation_status` with the same rationale.

FTA identifiers `forest_file_id`, `timber_mark`, `cutting_permit_id`, `cut_block_id` are user-entered on the Area Calculator tab, optionally pre-filled from FTA, validated at service layer, with no DB constraints. Full FTA integration is tracked in issue #1289.

Rename alignment: a Waste Plus block is the same as a cut_block. Block mark is the same as timber mark.

## Consequences

Positive

- Database enforces subject exclusivity for status events while allowing vocabulary evolution without migrations.
- Comments are consistently block-scoped with optional lifecycle linkage.
- Identity provider display names are preserved alongside structured endorsement data.
- BEC selection is region-appropriate and sourced from current Manual and Timber Pricing Branch data.
- Deferring code tables avoids a hybrid legacy/new code management pattern and keeps current feature delivery unblocked.

Negative

- Service-layer validation for status, event_type, and code-like fields requires disciplined code coverage to prevent invalid values.
- `details` JSONB remains unused until future features populate it.
- Future adoption of code tables will require a migration for each deferred field.

## Alternatives Considered

Use DB CHECK constraints for status and event_type vocabularies. Rejected: would require a migration for every vocabulary change and couples service evolution to schema.

Create code tables now for benchmark zones, maturities, harvest status, BEC zones and subvariants, mark type, and validation status. Rejected: legacy code table refresh process is incompatible with the new application architecture; piecemeal introduction creates inconsistency. Holistic strategy is preferred.

Store org_unit_no as NUMBER(10) mirroring source. Rejected: display would depend on Oracle availability; VARCHAR(3) code provides resilience.

Make `status_event_id` mandatory on block comments. Rejected: standalone block comments and endorsement comments exist without a lifecycle event.

## Follow-up

- Populate `status_event.details` JSONB when validation error reasons and rejection details are implemented.
- Track code table strategy in the planned broader schema migration; include candidate fields listed above.
- Complete FTA integration per issue #1289 to move FTA identifier validation beyond service layer if required.
- Add service tests covering status and event_type validation paths.

## Sources

- District Average Schema Q&A, 3 September 2026
- V1.0.3__district_volume.sql
- V1.1.0–V1.1.3 migrations
- JPA entities for District Average feature
- GitHub EPIC #625 and child issues
