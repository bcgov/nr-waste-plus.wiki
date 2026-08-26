---
type: Pattern
title: Correlation-ID Audit Trigger — Deferred Binding and Test Hygiene
description: Bind PostgreSQL transaction-local GUCs lazily via a Hibernate ConnectionProvider decorator; keep the manual customizer for GraalVM safety and follow four test-hygiene rules under auto-commit=false.
resource: https://github.com/bcgov/nr-waste-plus/blob/main/backend/src/main/java/ca/bc/gov/nrs/hrs/security/CorrelationIdConnectionProvider.java
tags: [hibernate, postgresql, audit, correlation-id, micrometer-tracing, testcontainers, graalvm]
timestamp: 2026-08-25T00:00:00Z
---

## Pattern

`CorrelationIdConnectionProvider` decorates Hibernate's `DatasourceConnectionProviderImpl`. On `getConnection()`, when a Micrometer span carries a non-blank `traceId`, it wraps the pooled connection in `DeferredCorrelationIdConnection`. The wrapper runs `SELECT set_config('app.correlation_id', ?, true)` exactly once, immediately before the first `createStatement`, `prepareStatement`, `prepareCall`, or `setSavepoint` call — after Spring has applied transaction isolation. No active span, noop span, or blank trace ID returns the raw connection.

## Failure mode

Eager binding (`setAutoCommit(false)` plus `set_config` inside `getConnection()`) opened the PostgreSQL transaction block before Spring ran `SET TRANSACTION ISOLATION LEVEL SERIALIZABLE`. Every SERIALIZABLE service method failed with:

```text
PSQLException: Cannot change transaction isolation level in the middle of a transaction
```

Hibernate acquires connections before applying isolation. Nothing issued during acquisition joins the caller's configured transaction.

## Constraints

- Pool-wide `spring.datasource.hikari.auto-commit=false` is required. `set_config(..., true)` needs an active transaction block; autocommit-on single statements never have one.
- The manual `HibernatePropertiesCustomizer` bean in `GlobalConfiguration` (`correlationIdConnectionProviderCustomizer`) must stay as-is: it builds `DatasourceConnectionProviderImpl` directly and registers the decorator under `JdbcSettings.CONNECTION_PROVIDER`. Bean-container SPI instantiation would reintroduce reflection lookups that break GraalVM/native-image builds.

## Testing lessons

1. **Real tracer over hand-rolled doubles.** A ~110-line `ThreadLocalTracer` implementing the full Micrometer SPI was replaced by `@AutoConfigureTracing` (org.springframework.boot.micrometer.tracing.test.autoconfigure, from `spring-boot-micrometer-tracing-test`, test scope) on `AbstractTestContainerIntegrationTest`. `@SpringBootTest` supplies no-op tracing components without it — see [Spring Boot Tracing in Integration Tests](/kb/backend/spring-boot-tracing-in-integration-tests.md).
2. **Wrap fixture writes in `TransactionTemplate`.** Under `auto-commit=false`, bare `jdbcTemplate` writes outside an explicit transaction roll back when Hikari reclaims the connection.
3. **pgjdbc maps SQL NULL to Java null.** Assert `isNullOrEmpty()`, not `isEmpty()`.
4. **Never wipe `hrs.district_volume`.** The integration database is shared across the suite and holds Flyway-seeded reference rows used by grade validation elsewhere. Prevent duplicate-open-entry collisions by giving test entities closed date ranges instead of deleting rows.
5. **Stale reports fake build failures.** Leftover `target/surefire-reports` and `target/failsafe-reports` can fail `failsafe:verify` with green tests because `failsafe-summary.xml` carries old failure state. Remove both directories before diagnosing.

## Detection

- Statements executed in any connection-acquire path — verify they cannot precede Spring's isolation setup.
- Hand-rolled tracer/SPI implementations in test sources.
- Fixture writes without a wrapping transaction while `auto-commit=false`.
- Fixture deletes against `hrs.district_volume`.

## Citations

[1] [PostgreSQL SET documentation](https://www.postgresql.org/docs/17/sql-set.html)

[2] [Using Tracing in Spring Boot tests](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html#testing-spring-boot-applications.tracing)

Related: [Correlation ID Audit Propagation](/architecture/backend/correlation-id-audit-propagation.md) — the architecture this pattern implements.
