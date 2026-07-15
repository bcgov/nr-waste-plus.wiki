---
title: "Fix Guide — React Testing Library act(...) Warnings"
type: fix-guide
domain: frontend
framework: react
testing: "vitest + @testing-library/react"
severity: warning
tags: [testing-library, act, react, vitest, tanstack-router, carbon]
created: 2026-07-14
updated: 2026-07-14
---

# Fix Guide — React Testing Library act(...) Warnings

## Problem

`act(...)` warnings print to stderr during `vitest` runs:

```text
An update to <Component> inside a test was not wrapped in act(...).
```

You see this warning when a state update lands after the test's synchronous code finishes, outside the `act()` helper. The trigger is an async task: a router transition, a validation callback, or a session refresh. The task resolves after `render()` returns, so the change slips past `act()`.

## Root Cause

You get these warnings from three sources. Each source runs an async state update that settles outside `act()`.

### Source 1 — Transitioner (internal to @tanstack/react-router)

`Transitioner` is an INTERNAL component of `@tanstack/react-router`, mounted by `RouterProvider`. When a component under test renders inside the test router helper (`createTestRouter` from `@/config/tests/routerTestHelper`), the router's mount-time async state update resolves outside `act()`. This is the largest source: 61 warnings in the `ReportingUnitCreate` suite before the fix.

### Source 2 — Carbon ComboBox / Field / FilterableMultiSelect

Real Carbon components run async state updates (for example `onBlurAsync` validation) after the synchronous test body ends. Those updates land outside `act()` and trigger warnings.

### Source 3 — AuthProvider

The app `AuthProvider` runs a periodic session-refresh that updates state outside `act()`. Components rendered under the real provider inherit the warning.

## Fix

### Fix 1 — Wrap render() in act() (Transitioner, validated 61 → 0)

Wrap the `render()` call inside the test's shared `renderComponent()` helper in `await act(async () => { render(<.../>); });`. Import `act` from `@testing-library/react` (v16).

```tsx
import { act, render, screen } from '@testing-library/react';

async function renderComponent() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const router = createTestRouter(() => <ReportingUnitCreate />);
  await router.load();
  await act(async () => {
    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );
  });
}
```

This fix removed all 61 `Transitioner` warnings from the `ReportingUnitCreate` suite.

### Fix 2 — Mock Carbon (ComboBox / Field / FilterableMultiSelect) — DOES NOT WORK (counterproductive)

> **Empirically disproven (2026-07-14).** A full `@carbon/react` mock (override every used
> component) **was piloted** on `coverage.unit.test.tsx`. It removed the `ComboBox` act warnings
> (16 → 0) but **increased** the total noise: `form.Field` ("Field") warnings went 11 → 30 and
> react-query `LocalSubscribe` warnings appeared 18 → 67 — a net rise from ~45 to ~97 stderr
> lines. Reverting to the real-Carbon setup restored the lower baseline. **Do not apply Carbon
> mocks to these files.**

**Why it backfires:** the dominant act warnings are **not** Carbon-internal. They come from:

- `@tanstack/react-form`'s `form.Field` component (literally named `Field`) — its store-driven
  state updates surface as `An update to Field inside a test was not wrapped in act(...)`.
- `@tanstack/react-query`'s store subscription — `An update to LocalSubscribe inside a test ...`.

A Carbon mock changes the async timing of the `ComboBox` (mock uses `useState`/local state instead
of Carbon's synchronous internal updates), which *breaks* the `act()` boundary for the
`form.Field`/`LocalSubscribe` updates that were previously landing inside `act()` with real
Carbon. Mocking Carbon therefore trades a small, removable warning class for a larger,
uncontrollable one. The `branch-coverage.unit.test.tsx` file stays clean only because its tests
use `user.selectOptions(...)` and never exercise the `form.Field` `onChangeAsync`/`onBlurAsync`
paths that emit the `Field`/`LocalSubscribe` warnings — not because its Carbon mock is special.

**Conclusion:** the `ComboBox`/`FilterableMultiSelect` act warnings are a *minority* third-party
signal. The remaining noise is fundamentally from react-form + react-query and cannot be removed
by mocking Carbon. Treat all of these as non-fatal test-output noise (every test passes).

### Fix 3 — AuthProvider (AuthProvider)

Root cause confirmed in `src/context/auth/AuthProvider.tsx`: its `useEffect` calls `void initializeAuth()` (an unawaited `async refreshUserState()`) and a `setInterval(refreshUserState, 3 * 60 * 1000)`. Both update `user`/`isLoading` state outside `act()` in tests that mount the real provider (via `createTestRouter`). The clean fix is test plumbing: wrap `render()` in `await act(async () => { ... })` **and** `await waitFor(...)` for the auth state to settle, or mock `AuthProvider`/`useAuth` so the provider effect does not run. The `AuthContext.unit.test.tsx` already wraps updates in `act` for its own tests; the 11 remaining warnings come from component tests that mount the real provider without awaiting its async init.

## Clean Reference

`branch-coverage.unit.test.tsx` lives in the same folder as index, coverage, additional-coverage, and form-submission. It uses the identical router setup but stays clean. It mocks `@carbon/react` and every test ends with `await waitFor(...)`. Copy it as the template for new tests in this folder.

## Still-Open KB Gaps

1. **`defaultSelected` DOM prop warning — FIXED (2026-07-14).** Removed the redundant `defaultSelected=""` on the controlled `RadioButtonGroup` in `src/components/waste/ReportingUnits/ReportingUnitCreate/index.tsx` (line ~218). Warning count dropped 1 → 0; full suite still green (154 files / 1861 tests).
2. **Carbon ComboBox/FilterableMultiSelect act warnings (~38 lines) — ACCEPTED AS NOISE.** Mocking Carbon was piloted and made the suite *worse* (see Fix 2). These are a minority third-party signal; leave as-is.
3. **`form.Field` ("Field", 23 lines) + react-query `LocalSubscribe` (31 lines) — ACCEPTED AS NOISE.** The dominant remaining warnings. They come from `@tanstack/react-form` and `@tanstack/react-query` store updates landing outside `act()`. Cannot be removed without wrapping every interaction in `act()` + `await waitFor(...)` across all affected files (large, behaviour-risky plumbing) or suppressing the `console.error` act lines in test setup.
4. **AuthProvider act warnings (11) — ACCEPTED AS NOISE (2026-07-14).** Part of the accepted third-party async noise; the user opted to leave it rather than plumb every test to await the provider's async init.
5. **`vi.spyOn(console, ...)` assertion or suppression pattern** — no page documents how to assert on or suppress console output during `act` warnings. Track this as a missing page (moot now that the noise is accepted).

## Resolution (2026-07-14)

| Item | Action | Result |
|---|---|---|
| A — `Transitioner` (61) | Wrap `render()` in `await act(async () => { … })` in each file's `renderComponent()` helper | **Fixed** (61 → 0). Validated green. |
| D — `defaultSelected` (1) | Remove redundant `defaultSelected=""` on the controlled `RadioButtonGroup` in `src/components/waste/ReportingUnits/ReportingUnitCreate/index.tsx` | **Fixed** (1 → 0). Validated green. |
| B — Carbon `ComboBox`/`FilterableMultiSelect` (~38) | Piloted full `@carbon/react` mock on `coverage` | **DISPROVEN / counterproductive** — removed the minority signal but multiplied `form.Field` + `LocalSubscribe` warnings (45 → 97 lines). Reverted. **Accepted as noise.** |
| `form.Field` (23) + react-query `LocalSubscribe` (31) | — | **Accepted as noise** — dominant source; from `@tanstack/react-form` + `@tanstack/react-query` store updates outside `act()`. |
| C — `AuthProvider` (11) | — | **Accepted as noise** — `AuthProvider.tsx` `void initializeAuth()` + `setInterval` update state outside `act()`. |

**Final state:** all 154 test files / 1861 tests pass. The remaining ~103 stderr `act(...)` warning lines are third-party async (react-form, react-query, Carbon internals, AuthProvider init) and are **non-fatal**. They are accepted as known test-output noise. Do **not** re-attempt Carbon mocks to silence them — that makes the suite worse.

## Related Pages

- [Fix Guide — testing-library/prefer-user-event](/kb/frontend/testing-library-prefer-user-event.md)
- [Fix Guide — testing-library/no-node-access](/kb/frontend/testing-library-no-node-access.md)
- [Fix Guide — Interacting with Carbon ComboBox in Tests](/kb/frontend/testing-library-carbon-combobox.md)
