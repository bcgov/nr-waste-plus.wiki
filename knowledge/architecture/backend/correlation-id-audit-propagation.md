---
type: Architecture
title: Correlation ID Audit Propagation
description: A Hibernate connection-provider decorator copies the current Micrometer trace ID into PostgreSQL transaction-local state for trigger-based audit correlation.
tags: [hibernate, postgresql, audit, correlation-id, graalvm]
timestamp: 2026-08-25T00:00:00Z
---

## Pattern

Waste Plus propagates the current Micrometer trace ID into PostgreSQL transaction-local state through a Hibernate `ConnectionProvider` decorator. The pattern is AOP-free, filter-free, and application-`ThreadLocal`-free, supporting the project's GraalVM native-image direction.

## Connection provider

`CorrelationIdConnectionProvider` decorates `DatasourceConnectionProviderImpl`. After acquiring a connection, it reads `tracer.currentSpan()`. For a non-noop span with a nonblank trace ID, it wraps the connection and executes a prepared `SELECT set_config('app.correlation_id', ?, true)` exactly once before the first statement-producing call. No active span, noop span, or blank trace ID returns the raw connection. The `true` argument prevents pooled-connection values from bleeding across transaction boundaries. Delegate configuration, lifecycle, stop, and unwrap behavior is forwarded.

## Audit migration

Migration `V1.0.6__audit_correlation_id.sql` guards `audit_event.correlation_id`, adds a partial `(correlation_id, changed_at DESC)` index, and reads `current_setting('app.correlation_id', true)`. The trigger stores the result only in `hrs.audit_event`; `hrs.audit_change` remains unchanged. V1.0.5 already defines `audit_event.correlation_id` as `VARCHAR(128)`, so the guarded V1.0.6 declaration preserves that effective width. Under `SECURITY DEFINER`, the actor fallback is `session_user`, not `current_user`.

## Validation boundary

Validated on Spring Boot 4.1.0, Hibernate ORM 7.4.1.Final, PostgreSQL 17, and the JVM. Six Testcontainers scenarios passed: active span, no span, raw JDBC write, distinct sequential transactions, same-thread connection reuse without bleed, and direct verification that the trigger uses `current_setting(..., true)`. A web-level MockMvc B3 test verified the supplied trace ID. Tests are intentionally not `@Transactional`; fixture maintenance uses `TransactionTemplate`, and `hrs.district_volume` is never wiped. Native-image compilation and runtime validation were not run.

## Related work

The pattern supports the audit trigger framework tracked in [PR #1188](https://github.com/bcgov/nr-waste-plus/pull/1188).
