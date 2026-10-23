# Directory Update Log

## 2026-10-22

- **Rewrite**: Rewrote [Routing](/architecture/frontend/Routing.md) for the file-based TanStack Router (PR #1447) — route files and generated tree, pathless auth/role layouts, `beforeLoad` flag gates, 404 split, redirect-after-login sequence, route-owned search state, nav projection, and add-a-route / add-a-flag-gate walkthroughs with mermaid diagrams.
- **Update**: Updated [Authentication](/architecture/frontend/Authentication.md) — redirect-preservation owners and route-protection section now describe the `_authenticated` layout and tier layouts instead of the deleted guard HOCs.
- **Update**: Updated [Roles](/architecture/frontend/Roles.md) — consumer list and redirect behavior now reference `computeAuthRedirect`, the `_authenticated` layout, and the role-tier layouts.
- **Update**: Updated [Frontend Structure](/architecture/frontend/Frontend Structure.md) — `src/routes/` tree replaced with the file-based routes + `src/routing/` helpers; `useSyncFiltersToSearchParams` hook entry removed.
- **Update**: Updated [Frontend Architecture Overview](/architecture/frontend/Frontend Architecture Overview.md) — component hierarchy and routing diagrams, route lifecycle, error-boundary notes, and URL-state diagram now describe the file-based router.

## 2026-10-05

- **Update**: Updated [Routing](/architecture/frontend/Routing.md) — block details route row now declares `featureFlag: reporting-unit-block-details-enabled` and `roles: ADMIN`; `featureFlag` field added to the `RouteDescription` snippet and field table; guard composition order includes `withFeatureFlag`; walkthrough notes the shipped guard.

## 2026-10-01

- **Update**: Updated [Routing](/architecture/frontend/Routing.md) — block details route renamed to `/reporting-units/$ruId/$blockId`; flat-sibling paragraph now describes the direct-child block addressing.
- **Update**: Updated [Frontend Architecture Overview](/architecture/frontend/Frontend Architecture Overview.md) — renamed route node, added a `ReportingUnitBlocksList` render edge from `ReportingUnitDetailsPage`, and a diagram history entry (issue #1369, decision D8).

## 2026-09-11

- Regenerated index.md to strict OKF format.
