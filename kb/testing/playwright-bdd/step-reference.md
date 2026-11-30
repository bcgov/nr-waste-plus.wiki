---
title: "Playwright BDD Step Reference"
type: reference
domain: testing
framework: playwright-bdd
tags: [playwright-bdd, gherkin, step-definitions, a11y, lighthouse, design-tokens]
created: 2026-07-14
updated: 2026-11-28
---

# Playwright BDD Step Reference

Gherkin steps registered in `e2e/playwright/steps/*.steps.ts`. Text values are quoted because definitions use `{string}` and `{int}` placeholders.

## Navigation and API setup

| Step | Variables | Description |
| --- | --- | --- |
| `I visit {string}` | Path | Opens a path and waits for the app shell |
| `the client filter for {string} should be visible` | Client number | Asserts a client filter chip |
| `the reporting unit API for {string} returns the {string} district average unit` | Id, grade | Stubs a reporting-unit response |
| `the block details API for {string} returns the {string} block` | `ruId/blockId`, state | Stubs a block-details response |
| `the reporting unit API for {string} returns no grade` | Id | Removes `grade` from a real response |

## Text and controls

| Step | Variables | Description |
| --- | --- | --- |
| `I can read {string}` | Text | Asserts visible text |
| `I cannot see {string}` | Text | Asserts absence |
| `I wait for the text {string} to appear` | Text | Waits for visibility |
| `I wait for the text {string} to appear after {string}` | Text, response URL fragment | Waits for a response, then asserts text |
| `the {string} tab should be selected` | Tab name | Checks `aria-selected` |
| `I click on the {string} button` / `I click on the {string} link` | Name | Clicks a button or link |
| `I search` | — | Clicks Search and waits for results |
| `I select the client {string}` / `I select the district {string}` | Value | Selects from the header panel |
| `I toggle the {string} switch on` / `off` | Label | Toggles a switch |
| `I type {string} into the {string} input` | Text, label | Types with key events |
| `I clear the {string} input` | Label | Clears and blurs |
| `the {string} input should contain {string}` | Label, value | Asserts field value |
| `I type {string} into the {string} autocomplete` | Text, label | Waits for the user API, then selects a match |
| `I select {string} from the {string} dropdown` | Option, label | Selects a Carbon dropdown option |

Locator helpers try `data-testid`, `aria-label`, visible text, and Carbon wrappers before role-based fallbacks. The old Cypress intercept alias is now a response URL fragment.

## Accessibility

`axe-playwright` scans and Playwright keyboard events cover: `the page should have no accessibility violations`, region-scoped scans, `I press {string} {int} times`, focus assertions, skip-link checks, live-region announcements, heading hierarchy, focus order, accessible names, and announced errors. Region short names are `main`, `header`, `footer`, `navigation`/`nav`, and `form`.

## Lighthouse and quality

Run in the dedicated `lighthouse` project with Chromium and a signed-in page.

| Step | Variables | Description |
| --- | --- | --- |
| `the lighthouse score should be at least:` | Category/value table | Asserts category thresholds |
| `the lighthouse metric {string} should be at most {string}` | Alias, maximum | Asserts a metric ceiling |
| `the UX quality score should be acceptable` | — | Applies the standard category and metric thresholds |

Aliases include `ttfb`, `lcp`, `fcp`, `cls`, and `tbt`. Cypress-era steps such as `the page should load quickly` and `the lighthouse metrics should be at most:` are no longer registered.

## UI/UX and design tokens

- `the {string} {string} should have {string} as {string}` — computed CSS property
- `the {string} {string} should use the {string} class` — CSS class
- `the {string} {string} should have {string} {string}` — property equals token value
- `the design tokens {string} should be defined` — tokens resolve
- `the {string} {string} should meet {string} standard for contrast` — WCAG contrast

## Authentication

`@loginAsIDIR` and `@loginAsBCeID` select a session created by the Playwright `setup` project. There are no login steps to write in a feature. `@chromeOnly` restricts a scenario to Chromium.

## See also

- [Developer Guide](developer-guide) — projects and CI.
- [Writing Scenarios](writing-scenarios) — feature conventions.
