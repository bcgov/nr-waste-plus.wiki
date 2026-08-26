---
type: Component
title: CorrelationIdConnectionProvider
description: Hibernate ConnectionProvider decorator that injects Micrometer B3 trace ID into PostgreSQL transaction-local GUC
tags: [hibernate, postgresql, micrometer, tracing, audit]
timestamp: 2026-08-26T00:00:00Z
---

## Overview

Decorates Hibernate's `DatasourceConnectionProviderImpl` to inject the current Micrometer B3 trace ID into the PostgreSQL transaction via `app.correlation_id` GUC. Uses deferred binding — the GUC is set lazily immediately before the first statement-producing call, after Spring has applied transaction isolation. No active span, noop span, or blank trace ID returns the raw connection.

## Examples

### Happy path (active span)

```java
Span span = tracer.nextSpan().name("test").start();
try (Tracer.SpanInScope ws = tracer.withSpan(span)) {
    repository.save(entity); // CorrelationIdConnectionProvider wraps connection
} finally {
    span.end();
}
// audit_event.correlation_id == span.context().traceId()
```

### No-span path

```java
repository.save(entity); // Raw connection returned, no GUC set
// audit_event.correlation_id == NULL
```

### Raw JDBC bypass

```java
jdbcTemplate.update("INSERT INTO hrs.district_volume ...");
// Bypasses Hibernate ConnectionProvider — correlation_id stays NULL
```

## Key Design Decisions

- **Deferred binding:** GUC set before first `createStatement`/`prepareStatement`, not at `getConnection()`. Required because Hibernate acquires connections before applying caller's isolation level.
- **Transaction-local:** `set_config(..., true)` discards on commit/rollback. No reset bookkeeping needed.
- **GraalVM-safe:** No reflection, no proxies, no runtime bytecode.
- **Pool prerequisite:** `spring.datasource.hikari.auto-commit=false` required for active transaction block.
- **Migration safeguards:** V1.0.6 guards the correlation column, adds a partial correlation-time index, and reads the GUC with `current_setting('app.correlation_id', true)`.

## Citations

- Source: [`CorrelationIdConnectionProvider.java`](https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/main/java/ca/bc/gov/nrs/hrs/security/CorrelationIdConnectionProvider.java)
- Source: [`GlobalConfiguration.java`](https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/main/java/ca/bc/gov/nrs/hrs/configuration/GlobalConfiguration.java)
- PR: [#1258](https://github.com/bcgov/nr-waste-plus/pull/1258)
