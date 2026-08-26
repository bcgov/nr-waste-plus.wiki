---
type: Component
title: Audit Tables
description: PostgreSQL audit_event and audit_change schema used by the district-volume trigger.
tags: [backend, postgresql, audit, data]
timestamp: 2026-08-26T00:00:00Z
---

## Audit Tables

<!-- markdownlint-disable MD013 -->

The `hrs.audit_event` table groups a mutation and `hrs.audit_change` stores the
changed row's complete JSONB images. The current trigger writes one event/change
pair for every `INSERT`, `UPDATE`, or `DELETE` on `hrs.district_volume`.

## Schema

`audit_event` has `id BIGSERIAL PRIMARY KEY`, `action VARCHAR(32) NOT NULL`,
`changed_by VARCHAR(128) NOT NULL`, `changed_at TIMESTAMPTZ NOT NULL DEFAULT
NOW()`, nullable `reason VARCHAR(500)`, and nullable `correlation_id
VARCHAR(128)`. It has indexes on `(changed_by, changed_at DESC)` and the partial
`(correlation_id, changed_at DESC)` lookup where the correlation is not null.

`audit_change` has `id BIGSERIAL PRIMARY KEY`, `event_id BIGINT NOT NULL`
referencing `audit_event(id)`, `entity_type VARCHAR(64) NOT NULL`, `entity_id
BIGINT NOT NULL`, `action VARCHAR(32) NOT NULL`, nullable `previous_values` and
`current_values` JSONB, and `changed_columns TEXT[] NOT NULL DEFAULT '{}'`. The
entity identifier is intentionally polymorphic and has no foreign key. Indexes
support event lookup and entity/time lookup.

The migrations contain no retention or archival policy. The trigger stores
`reason` as null for the current source because `district_volume` has no reason
column. `correlation_id` is transaction-local state copied from
`app.correlation_id`; it is null when unset.

## Examples

```sql
SELECT event.id, event.action, event.changed_by, event.changed_at,
       change.entity_type, change.entity_id, change.previous_values,
       change.current_values, change.changed_columns
FROM hrs.audit_event AS event
JOIN hrs.audit_change AS change ON change.event_id = event.id
WHERE event.correlation_id = :correlation_id
ORDER BY event.changed_at DESC, change.id DESC;
```

## Related concepts

See the [database trigger audit process](/kb/backend/database-trigger-audit-process.md)
and [correlation-ID audit propagation](/architecture/backend/correlation-id-audit-propagation.md).

## Citations

[1] [V1.0.5 audit migration](https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/main/resources/db/migration/V1.0.5__audit_and_soft_delete.sql)

[2] [V1.0.6 correlation migration](https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/main/resources/db/migration/V1.0.6__audit_correlation_id.sql)

[3] [AuditEvent.java](https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/main/java/ca/bc/gov/nrs/hrs/entity/audit/AuditEvent.java)

[4] [AuditChange.java](https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/main/java/ca/bc/gov/nrs/hrs/entity/audit/AuditChange.java)
