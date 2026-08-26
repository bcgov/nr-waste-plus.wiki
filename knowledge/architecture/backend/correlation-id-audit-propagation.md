---
type: Pattern
title: Correlation ID Audit Propagation
description: A Hibernate connection-provider decorator copies the current Micrometer trace ID into PostgreSQL transaction-local state for trigger-based audit correlation.
tags: [hibernate, postgresql, audit, correlation-id, graalvm]
timestamp: 2026-08-25T00:00:00Z
---

# Pattern

Waste Plus propagates the current Micrometer trace ID into PostgreSQL transaction-local state through a Hibernate `ConnectionProvider` decorator. The pattern is AOP-free, filter-free, and application-`ThreadLocal`-free, supporting the project's GraalVM native-image direction.

# Connection provider

`CorrelationIdConnectionProvider` wraps `DatasourceConnectionProviderImpl`. After acquiring a connection, it reads `tracer.currentSpan()`. For a non-no-op span with a nonblank trace ID, it executes a prepared `SELECT set_config('app.correlation_id', ?, true)` before Hibernate uses the connection. The `true` argument prevents pooled-connection values from bleeding across transaction boundaries. Calls without a span skip propagation. Delegate configuration, lifecycle, stop, and unwrap behavior is forwarded.

# Audit migration

Migration `V1.0.6__audit_correlation_id.sql` reads `current_setting('app.correlation_id', true)` and stores the result only in `hrs.audit_event`; `hrs.audit_change` remains unchanged. V1.0.5 already defines `audit_event.correlation_id` as `VARCHAR(128)`, so the additive V1.0.6 `VARCHAR(64)` declaration does not narrow the existing column. A separately reviewed migration is required for any future narrowing.

# Validation boundary

Validated on Spring Boot 4.1.0, Hibernate ORM 7.4.1.Final, PostgreSQL 17, and the JVM. Five real PostgreSQL integration scenarios passed: active span, no span, raw JDBC write, distinct sequential transactions, and same-thread connection reuse without bleed. Native-image compilation and runtime validation were not run. The cost of `set_config` per connection acquisition remains to be measured if connection handling changes.

# Related work

The pattern supports the audit trigger framework tracked in [PR #1188](https://github.com/bcgov/nr-waste-plus/pull/1188).
