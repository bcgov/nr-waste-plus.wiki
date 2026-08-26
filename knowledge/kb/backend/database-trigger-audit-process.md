---
type: Pattern
title: Database Trigger Audit Process
description: Trigger, transaction, actor, correlation, and test behavior for data auditing.
tags: [backend, postgresql, audit, triggers, tracing, testing]
timestamp: 2026-08-26T00:00:00Z
---

## Database Trigger Audit Process

<!-- markdownlint-disable MD013 -->

The `AFTER INSERT OR UPDATE OR DELETE` row trigger on `hrs.district_volume`
calls the `SECURITY DEFINER` function `hrs.audit_district_volume_change()`.
The function builds complete OLD/NEW JSONB images, classifies `CREATE`,
`UPDATE`, `SOFT_DELETE`, or `DELETE`, inserts one `audit_event`, and then inserts
one linked `audit_change`. A false-to-true `deleted` transition is a
`SOFT_DELETE`.

The actor is selected from row audit columns and falls back to `session_user`.
The function uses `current_setting('app.correlation_id', true)` so missing
transaction-local state yields null rather than an exception. Hibernate binds a
nonblank active Micrometer trace ID with `SELECT set_config('app.correlation_id',
?, true)` before first statement use. No span, noop span, blank ID, or raw JDBC
path remains auditable but has a null correlation.

## Transaction behavior

The audit inserts share the source mutation transaction. Commit persists the
source row and its event/change pair; rollback removes both. The local GUC is
discarded at the same boundary. The integration tests are not `@Transactional`;
fixture writes use `TransactionTemplate`, and cleanup truncates only the two
audit tables, never `hrs.district_volume`.

## Test coverage

Unit tests cover entity JSON handling and JWT actor selection. Testcontainers
integration tests cover active span, no span, raw SQL, sequential trace IDs,
pooled connection reuse, missing-setting safety, and the web POST with B3
headers. The web test verifies both the correlated event and its audit change.

## Boundaries

The inspected migrations attach this trigger only to `hrs.district_volume`.
No retention policy or native-image runtime validation is evidenced. The
`reason` schema field is currently null for this trigger because the source table
has no reason column.

## Related concepts

See the [audit tables](/components/audit-tables.md), [correlation-ID propagation](/architecture/backend/correlation-id-audit-propagation.md),
and [deferred-bind test hygiene](/kb/backend/correlation-id-audit-trigger-deferred-binding-and-test-hygiene.md).

## Citations

[1] [V1.0.5 audit migration](https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/main/resources/db/migration/V1.0.5__audit_and_soft_delete.sql)

[2] [V1.0.6 correlation migration](https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/main/resources/db/migration/V1.0.6__audit_correlation_id.sql)

[3] [CorrelationIdConnectionProvider.java](https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/main/java/ca/bc/gov/nrs/hrs/security/CorrelationIdConnectionProvider.java)

[4] [CorrelationIdAuditIntegrationTest.java](https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/test/java/ca/bc/gov/nrs/hrs/security/CorrelationIdAuditIntegrationTest.java)

[5] [DistrictVolumeCorrelationIdAuditIntegrationTest.java](https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/test/java/ca/bc/gov/nrs/hrs/controller/DistrictVolumeCorrelationIdAuditIntegrationTest.java)
