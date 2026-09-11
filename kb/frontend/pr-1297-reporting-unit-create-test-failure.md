---
title: "Postmortem — PR #1297 Reporting Unit Create Test Failure"
type: postmortem
description: "An unawaited asynchronous render helper leaked a form into the following Vitest test on PR #1297."
domain: frontend
tags: [vitest, testing-library, async-tests, tanstack-router, pr-1297]
---

# Postmortem — PR #1297 Reporting Unit Create Test Failure

## Summary

PR #1297 on `renovate/lock-file-maintenance` failed its frontend unit-test job while testing commit `96d1d50c` (lock-file maintenance). The primary defect was an unawaited asynchronous test render helper. The fix awaited that helper and made the target form assertion use the component's unique test ID. No application source or tests outside the changed test file were modified.

## Symptom

GitHub Actions run `34272771245`, failed job `102281181669` (`Frontend Unit Tests / Frontend Unit Tests`), failed at `Run frontend unit tests without sonar`.

Vitest reported one failure in `frontend/src/components/waste/ReportingUnits/ReportingUnitCreate/index.unit.test.tsx`, test `component initialization > sets up form with initial null values`, at line 607:

```text
Found multiple elements with the role "form" and name /create reporting unit/i
```

The component renders one form with `aria-label="Create reporting unit"` and `data-testid="create-ru-form"` in `frontend/src/components/waste/ReportingUnits/ReportingUnitCreate/index.tsx`.

## Root cause

The primary root cause was asynchronous test setup that was not awaited. `renderComponent` creates and loads a TanStack test router, then awaits `act(async () => { render(...) })`. The preceding test, `initializes without errors`, called `expect(() => renderComponent()).not.toThrow()` synchronously. That assertion did not await the helper's later render. The render could therefore leak into the following test, leaving multiple rendered forms in the DOM. CI confirmed this cross-test contamination.

The form query was a separate, defensive concern. A role/name query was ambiguous when leaked DOM existed; it was not the cause of the leak.

## Fix

The final diff changed only `frontend/src/components/waste/ReportingUnits/ReportingUnitCreate/index.unit.test.tsx`:

- The initialization test now calls `await renderComponent();`.
- The form assertion uses `screen.getByTestId('create-ru-form')`, which identifies the intended form uniquely.

The awaited helper is the primary fix. The test-ID query is a defensive test-query improvement that preserves the assertion against the intended form and avoids ambiguity.

## Validation

All requested checks passed:

- `npm run test:unit -- --run src/components/waste/ReportingUnits/ReportingUnitCreate/index.unit.test.tsx` — 44/44 tests passed.
- `npm exec eslint -- --max-warnings=0 src/components/waste/ReportingUnits/ReportingUnitCreate/index.unit.test.tsx` — passed.
- `npm exec tsc -- --noEmit` — passed.
- `git diff --check` — passed.

No commit or push was made.

## Timeline

- PR: #1297, branch `renovate/lock-file-maintenance`.
- Commit under test: `96d1d50c` (lock-file maintenance).
- GitHub Actions run: `34272771245`; failed job: `102281181669`.
- The available record provides no explicit dates or times for these events.

## Why it slipped through

The preceding test used a synchronous `not.toThrow()` shape around a Promise-returning helper, so it did not exercise the helper's asynchronous completion. The failure depended on the later render completing after that test's synchronous assertion and remaining in the shared DOM. The following test's semantic role/name query then exposed the leaked duplicate. A passing local path that did not reproduce the same timing or test ordering could miss the contamination.

## Prevention

- Await every helper that performs router loading, asynchronous `act`, or rendering work before asserting or ending a test.
- Treat Promise-returning render helpers as asynchronous in their names, signatures, and call sites.
- Keep cleanup and test isolation assumptions explicit when a helper loads a router or mounts providers.
- Prefer a unique, intentional test contract such as `data-testid="create-ru-form"` when the assertion targets one known form and accessible-name matching can be ambiguous.

## Follow-up

No owner, deadline, or tracking item was assigned. The focused test, lint, TypeScript, and diff checks are complete; CI can be rerun for PR #1297 if needed.
