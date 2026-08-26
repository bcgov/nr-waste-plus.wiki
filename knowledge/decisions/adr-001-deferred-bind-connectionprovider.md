---
type: Decision Record
title: "ADR 001: Deferred-Bind ConnectionProvider for Transaction-Local GUC"
description: Architectural decision to use deferred-bind ConnectionProvider decorator for B3 trace propagation
tags: [architecture, hibernate, postgresql, tracing]
timestamp: 2026-08-26T00:00:00Z
---

## Status

Accepted

## Context

The audit trigger framework needs the B3 trace ID captured into `audit_event.correlation_id`. PostgreSQL GUCs set with `set_config(..., true)` are transaction-local. The challenge is *when* to execute the statement — Hibernate acquires the connection before applying the caller's isolation level.

## Decision

Use a deferred-bind `ConnectionProvider` decorator that wraps JDBC connections and executes `set_config` exactly once immediately before the first statement-producing call, after Spring has applied transaction isolation. Configure Hikari with `auto-commit=false` so the transaction-local setting executes inside an active transaction.

## Alternatives Considered

- **Eager binding in `getConnection()`** — Rejected: breaks SERIALIZABLE isolation.
- **Spring AOP / `@Around`** — Rejected: not GraalVM-safe, breaks on self-invocation.
- **Request filter** — Rejected: executes before transaction begins.
- **Session-scoped GUC + reset** — Rejected: leaks state on missed close paths.
- **LazyConnectionDataSourceProxy** — Rejected: does not solve isolation ordering.

## Consequences

- No AOP, no filter, no ThreadLocal — minimal surface area.
- GraalVM/native-image safe.
- Full `Connection` wrapper (464 lines) must forward correctly.
- Pool-wide `auto-commit=false` changes default connection behavior.
- V1.0.6 adds a partial correlation-time index and uses `current_setting('app.correlation_id', true)`; the effective existing column width remains `VARCHAR(128)`.

## Citations

- ADR: [ADR-001-Deferred-Bind-ConnectionProvider](/Decisions/ADR-001-Deferred-Bind-ConnectionProvider.md)
- Component: [CorrelationIdConnectionProvider](/Components/CorrelationIdConnectionProvider.md)
- PR: [#1258](https://github.com/bcgov/nr-waste-plus/pull/1258)
