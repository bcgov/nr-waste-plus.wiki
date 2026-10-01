---
type: Component
title: ReportingUnitBlockDetails
description: Read-only District Average block details page at /reporting-units/$ruId/blocks/$blockId (issue #1369).
tags: [frontend, react, reporting-unit, district-average, read-only, page]
timestamp: 2026-10-01T00:00:00Z
---

# ReportingUnitBlockDetails

`ReportingUnitBlockDetailsPage` renders the read-only District Average block details page for a single reporting unit. It fetches the reporting unit, shows the page banner with a clickable breadcrumb and a focusable `h1`, the [Block Details Summary](BlockDetailsSummary) card, a results region, and a Back action.

## Route

`/reporting-units/$ruId/blocks/$blockId` (issue #1369, parent epic #625).

Registered in `routePaths.tsx` as a flat sibling of `/reporting-units/$ruId` — `protected: true`, `isSideMenu: false`, wrapped with `withLazyLayout`. No loader, no roles, and no feature flag. Route params are read in the component with `useParams({ strict: false })` and parsed with `Number()`.

## Source References

- Source: `frontend/src/pages/ReportingUnitBlockDetails/index.tsx`
- Styles: `frontend/src/pages/ReportingUnitBlockDetails/index.scss`
- Tests: `frontend/src/pages/ReportingUnitBlockDetails/index.unit.test.tsx`, `index.e2e.test.tsx`, `index.a11y.test.tsx`

## Public Interface

| Name | Type | Description |
| --- | --- | --- |
| `ReportingUnitBlockDetailsPage` | `FC` (default export) | Page component consumed by the route table. |

Page-internal constants (not exported): `EVENT_TARGET = 'reporting-unit-block-details'` scopes the inline error notification; `EMPTY_RESULTS_HEADERS` and `EMPTY_RESULTS_CONTENT` drive the results region.

## Behavior

The page renders one of three branches based on the `useReportingUnitDetailsQuery` result:

| Branch | Condition | Renders |
| --- | --- | --- |
| Loading | `isLoading` | [Block Details Skeleton](BlockDetailsSkeleton) after 300 ms via the [Delayed Flag Hook](hook-delayedflag); nothing before that |
| Error / missing | `isError` or no `data` | PageTitle `Reporting Unit Block not found` + [Page Notification](PageNotification) (eventTarget) + primary Retry button (`refetch()`) + secondary Back button (`renderIcon={ArrowLeft}`, `navigateInTree(navigate, '/reporting-units/${ruId}')` from `frontend/src/routes/inTreePaths.ts`) |
| Success | data resolved | Banner + [Page Notification](PageNotification) + [Block Details Summary](BlockDetailsSummary) + results region + secondary Back button |

### Success branch

- PageTitle with `title` set to `Reporting Unit No. {ruId}`, `subtitle` set to `View reporting unit details`, and `breadCrumbs` set to:

```tsx
breadCrumbs={[
  { name: 'Reporting unit', path: `/reporting-units/${ruId}` },
  { name: 'Blocks', path: `/reporting-units/${ruId}/blocks/${blockId}` },
]}
```

- Both crumbs are clickable (decision D6 — deviates from the issue acceptance criteria, which asked for a plain-text Blocks crumb). The Blocks crumb points to the current route because no blocks-list route exists yet.
- Focus: the banner `Column` holds a ref; once data resolves, a `useEffect` sets `tabindex="-1"` on the `h1` and calls `.focus()`. `PageTitle` itself is unchanged.
- Results region: an actual [Table](TableResource) instance with `id="block-details-results"` and an empty pageable payload:

```tsx
headers={[]}                                   // TableHeaderType[]
content: { content: [], page: { size: 10, number: 0, totalElements: 0, totalPages: 0 } }
```

The empty pageable shape surfaces `TableResource`'s built-in [Empty Section](EmptySection) `No results` state (decision D2). No custom empty copy; `TableResource` is unmodified.

## Scope Decisions

- Approved scope covers slices 1, 2, 4, and 5 only (decision D1). Slice 3 — results table columns, status tags, expand rows, pagination, and the result-count live region — is held until backend issue #1250 (block-information, submission-details, and eligibility endpoints) lands. The rework risk was user-accepted.
- Status-tag vocabulary is constrained by ADR-004 but is not implemented yet (slice 3 work).
- No Edit, Trash, uploader, progress, or toolbar controls are rendered. These elements are hidden in Figma frame 161:29613 — do-not-render by decision.
- No feature flag gates this route (decision D5).

## Known Constraints

- The Blocks crumb navigates to the current route; it needs retargeting when a blocks-list route is added.
- The results region is intentionally empty; populating it is slice 3 work tracked on issue #1250.
- `useParams({ strict: false })` is required because the component is not the direct route owner in the strongly-typed router; `ruId` and `blockId` are not compile-time validated.

## Change Impact

- [Routing](Routing) — ROUTES table entry for the new route.
- [Frontend Architecture Overview](Frontend-Architecture-Overview) — route diagram and shared hooks list.
- [Block Details Summary](BlockDetailsSummary) — summary card rendered by this page.
- [Block Details Skeleton](BlockDetailsSkeleton) — loading skeleton for this page.
- [useReportingUnitDetailsQuery](useReportingUnitDetailsQuery) — shared query hook backing the page.

## See Also

- [Block Details Summary](BlockDetailsSummary)
- [Reporting Unit Details Tombstone](ReportingUnitDetailsTombstone)
- [Custom Made Components](Components)
