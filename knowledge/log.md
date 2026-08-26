# Update Log

## 2026-08-26

* **Creation**: Added [Audit Tables](/components/audit-tables.md) and [Database Trigger Audit Process](/kb/backend/database-trigger-audit-process.md) documenting the PostgreSQL audit schema and source-backed trigger flow.
* **Creation**: Added [CorrelationIdConnectionProvider](/components/correlationidconnectionprovider.md) — Hibernate ConnectionProvider decorator component reference for B3 trace propagation.
* **Creation**: Added [ADR 001: Deferred-Bind ConnectionProvider for Transaction-Local GUC](/decisions/adr-001-deferred-bind-connectionprovider.md) — architectural decision record for the deferred-bind pattern.
* **Update**: Updated PR #1258 source paths and corrected deferred binding, six integration scenarios, migration safeguards, SECURITY DEFINER actor fallback, and wiki-relative links.

## 2026-08-25

* **Creation**: Added [Correlation-ID Audit Trigger — Deferred Binding and Test Hygiene](/kb/backend/correlation-id-audit-trigger-deferred-binding-and-test-hygiene.md) covering the lazy GUC binding pattern, the anti-simplification constraint on the manual customizer, and the test-hygiene lessons.
* **Creation**: Added backend testing, debugging, and architecture concepts from the corrected correlation-ID spike. The entries were restructured rather than copied verbatim.
