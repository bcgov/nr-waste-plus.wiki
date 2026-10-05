# Directory Update Log

## 2026-10-05

- **Update**: Updated [Routing](/architecture/frontend/Routing.md) — block details route row now declares `featureFlag: reporting-unit-block-details-enabled` and `roles: ADMIN`; `featureFlag` field added to the `RouteDescription` snippet and field table; guard composition order includes `withFeatureFlag`; walkthrough notes the shipped guard.

## 2026-10-01

- **Update**: Updated [Routing](/architecture/frontend/Routing.md) — block details route renamed to `/reporting-units/$ruId/$blockId`; flat-sibling paragraph now describes the direct-child block addressing.
- **Update**: Updated [Frontend Architecture Overview](/architecture/frontend/Frontend Architecture Overview.md) — renamed route node, added a `ReportingUnitBlocksList` render edge from `ReportingUnitDetailsPage`, and a diagram history entry (issue #1369, decision D8).

## 2026-09-11

- Regenerated index.md to strict OKF format.
