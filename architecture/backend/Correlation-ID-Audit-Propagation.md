# Correlation ID Audit Propagation

## Pattern

Waste Plus propagates the current Micrometer trace ID into PostgreSQL transaction-local state through a Hibernate `ConnectionProvider` decorator. The pattern is AOP-free, filter-free, and application-`ThreadLocal`-free. It was selected to keep correlation capture compatible with the project's GraalVM native-image direction.

## Connection provider

`CorrelationIdConnectionProvider` wraps Hibernate's `DatasourceConnectionProviderImpl`. After acquiring a connection, it reads `tracer.currentSpan()`. For a non-no-op span with a nonblank trace ID, it executes a prepared statement before Hibernate uses the connection:

```sql
SELECT set_config('app.correlation_id', ?, true)
```

The `true` argument makes the setting transaction-local, which prevents a value from bleeding into a later transaction when a pooled connection is reused. Calls without a span skip propagation. Delegate configuration, lifecycle, stop, and unwrap behavior is forwarded; a failed propagation returns the borrowed connection before rethrowing the SQL exception.

## Hibernate wiring

Production configuration creates one `DatasourceConnectionProviderImpl`, binds the application `DataSource`, wraps it, initializes its lifecycle, and registers it with Hibernate's canonical `JdbcSettings.CONNECTION_PROVIDER` property (`hibernate.connection.provider_class`) through a `HibernatePropertiesCustomizer`.

## Audit migration

Migration `V1.0.6__audit_correlation_id.sql` reads:

```sql
corr_id := current_setting('app.correlation_id', true);
```

The trigger stores the value only in `hrs.audit_event`. `hrs.audit_change` remains unchanged. V1.0.5 already defines `audit_event.correlation_id` as `VARCHAR(128)`; the additive V1.0.6 declaration of `VARCHAR(64)` does not narrow an existing column. A fresh migrated database therefore retains the V1.0.5 width. Any required narrowing needs a separately reviewed migration.

## Validation boundary

The pattern was validated on Spring Boot 4.1.0, Hibernate ORM 7.4.1.Final, PostgreSQL 17, and the JVM. Five real PostgreSQL integration scenarios passed: active span, no span, raw JDBC write, distinct sequential transactions, and same-thread connection reuse without bleed. A web B3 test used `@AutoConfigureTracing` and verified the fixed trace ID in `audit_event.correlation_id`.

Native-image compilation and runtime validation were not run. They remain follow-up work. The cost of running `set_config` on each provider connection acquisition should be measured if connection handling changes.

## Related work

The pattern supports the audit trigger framework tracked in [PR #1188](https://github.com/bcgov/nr-waste-plus/pull/1188).
