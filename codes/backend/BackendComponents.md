# Backend Components

Backend source-synced components and utilities migrated from former `/Components` folder. Each component includes source code references, types, and test coverage details.

## List of components

### Core

| Component | Description |
| --- | --- |
| [Audit-Tables](Audit-Tables.md) | PostgreSQL event and row-change audit schema for tracking data changes. |
| [CorrelationIdConnectionProvider](CorrelationIdConnectionProvider.md) | Backend decorator that propagates B3 trace IDs to PostgreSQL transaction-local state for audit correlation. |
