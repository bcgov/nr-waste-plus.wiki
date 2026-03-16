# WasteSearchFilters Refactoring Documentation

## Overview

The `WasteSearchFilters` component was refactored to separate data loading and filter-state orchestration from the filter bar UI. At refactor completion, the component was reduced from **~160 lines to ~100 lines**, becoming a mostly declarative layout component backed by two dedicated hooks.

The main goal was to take a component that mixed reference-data queries, filter-state transitions, preference synchronization, URL synchronization, and UI rendering, and split those responsibilities into clearer layers.

## Refactoring Goals

✅ **Separate concerns** — move reference-data fetching and filter-state orchestration out of JSX  
✅ **Improve readability** — leave the main component focused on layout and wiring  
✅ **Increase test coverage** — add focused unit tests for the extracted hooks  
✅ **Preserve behavior** — keep search, filter chips, URL sync, and preference sync unchanged  
✅ **Support future reuse** — allow other filter surfaces to reuse the same hooks  

## Architecture

### Before

```
WasteSearchFilters (~160 lines)
├── Reference-data queries
├── Filter state
├── Handler factories
├── URL synchronization
├── Preference synchronization
├── Active-filter removal logic
└── Filter bar JSX
```

### After

```
WasteSearchFilters (~100 lines at refactor completion) — Filter bar UI
├── useWasteSearchFilterOptions hook — reference-data queries
├── useWasteSearchFilters hook — filter state + handlers + sync logic
├── WasteSearchFiltersActive — active tag rendering/removal
└── WasteSearchFiltersAdvanced — advanced modal orchestration
```

## Extracted Pieces

### 1. **useWasteSearchFilterOptions** Hook

**File**: `useWasteSearchFilterOptions.ts`  
**Responsibility**: Load and expose reference data used by the primary filter bar

**Data sources:**

- sampling options
- district options
- status options

**Behavior:**

- fetches all three datasets through TanStack Query
- applies shared query defaults for stable caching behavior
- returns empty arrays until data is available so the UI can render safely

**Why extracted:**

- the query layer is independent from filter-state management
- keeps the main component free from repetitive `useQuery` blocks
- makes caching and query behavior easier to reason about in one place

**Tests**: `useWasteSearchFilterOptions.unit.test.tsx` (9 tests)

---

### 2. **useWasteSearchFilters** Hook

**File**: `useWasteSearchFilters.ts`  
**Responsibility**: Own filter state, modal state, handler factories, and synchronization side effects

**Behavior:**

- stores the active filter object in local state
- tracks advanced-search modal open/closed state
- provides handlers for:
	- free-text updates
	- multiselect updates
	- generic typed field updates
	- active-filter removal
- synchronizes filters to URL/search params
- hydrates filters from saved preferences
- emits a cleaned filter payload to the parent via `onChange`

**Why extracted:**

- state orchestration is more complex than the rendered JSX
- the hook has clear testable inputs/outputs
- preference sync and URL sync are side effects that should not obscure the UI layout

**Tests**: `useWasteSearchFilters.unit.test.tsx` (15 tests)

---

## Refactored Main Component

**File**: `index.tsx`

**Responsibilities:**

1. Render the primary search input
2. Render district, sampling, and status multiselects
3. Render desktop/mobile search and advanced-search buttons
4. Render the active-filter bar
5. Wire the advanced modal to the extracted hook state

**Key changes:**

- replaced inline reference-data queries with `useWasteSearchFilterOptions`
- replaced inline filter state + handlers with `useWasteSearchFilters`
- kept the visual structure and responsive layout intact
- reduced the component to a UI-focused orchestration layer

## Behavior Preserved

The refactor intentionally preserved all existing filter behavior:

- main search term updates
- district, sampling, and status multiselect behavior
- advanced search modal opening and closing
- active filter tag removal
- filter synchronization to URL params
- preference hydration for district/client-related state
- parent `onChange` and `onSearch` contract

## Test Structure

```
WasteSearchFilters/
├── index.unit.test.tsx (8 tests)
│   ├── main layout
│   ├── button behavior
│   ├── responsive button scenarios
│   └── modal wiring
├── useWasteSearchFilterOptions.unit.test.tsx (9 tests)
│   ├── sampling query
│   ├── district query
│   ├── status query
│   └── fallback values/cache behavior
├── useWasteSearchFilters.unit.test.tsx (15 tests)
│   ├── filter state updates
│   ├── multiselect updates
│   ├── typed generic updates
│   ├── active-filter removal
│   ├── parent onChange emission
│   └── modal state
└── utils.unit.test.ts
```

**Total tests around the filter-bar refactor**: 32 focused tests for the component and extracted hooks

## Code Metrics

| Metric | Before | After | Change |
|--------|--------|-------|--------|
| Main component lines | ~160 | ~100 | -37% |
| Reference-data queries in main component | 3 | 0 | ✅ Extracted |
| State/sync logic in main component | Mixed in | Hook-based | ✅ Extracted |
| New hooks | 0 | 2 | +2 |
| Focused hook tests | 0 | 24 | +24 |

## Migration Guide

### Consumer code

The public `WasteSearchFilters` API remains unchanged:

```tsx
<WasteSearchFilters value={filters} onChange={setFilters} onSearch={runSearch} />
```

### Reuse opportunities

Other search/filter surfaces can reuse:

```tsx
import { useWasteSearchFilterOptions } from '.../WasteSearchFilters/useWasteSearchFilterOptions';
import { useWasteSearchFilters } from '.../WasteSearchFilters/useWasteSearchFilters';
```

## Quality Assurance

✅ Existing filter-bar behavior preserved  
✅ Hook-level tests added for data loading and state orchestration  
✅ URL sync and preference sync preserved  
✅ Main component simplified to mostly declarative layout  
✅ No consumer-facing API changes  

## Benefits Realized

1. **Better separation of responsibilities** — query logic, state logic, and UI layout now live in different places.
2. **Higher test confidence** — critical logic moved into hooks with focused unit tests.
3. **Cleaner UI component** — the main file is easier to scan and modify.
4. **Safer future changes** — new filter behavior can often be added in hook code without inflating JSX complexity.

## Notes

Line counts reflect the refactor completion state on March 16, 2026. Later follow-up fixes and type-safety improvements may increase the current file size without changing the architectural split documented here.

---

**Refactoring completed**: March 16, 2026  
**Backward compatibility**: 100% maintained  
**Primary outcome**: Main filter bar reduced to UI orchestration backed by two focused hooks
