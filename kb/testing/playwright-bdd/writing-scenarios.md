---
title: "Writing Playwright BDD Test Scenarios"
type: guide
domain: testing
framework: playwright-bdd
tags: [playwright-bdd, gherkin, bdd, scenarios, feature-files]
created: 2026-07-14
updated: 2026-11-28
---

# Writing Playwright BDD Test Scenarios

Guide for writing Gherkin scenarios in `e2e/features/`. No coding experience required.

## Gherkin and playwright-bdd

[Gherkin](https://cucumber.io/docs/gherkin/) is plain text that reads like a recipe. `playwright-bdd` generates Playwright tests from `.feature` files at run time. You describe what should happen; developers implement the steps.

Free course: [BDD Overview for Business Analysts and Product Owners](https://school.cucumber.io/courses/bdd-overview-for-business-analysts-and-product-owners).

Gherkin is sensitive to spacing and keyword casing. Use the exact casing shown below.

## Submitting a test through GitHub Issues

1. Open [Issues](https://github.com/bcgov/nr-waste-plus/issues) and select **New issue**.
2. Choose **User provided automated test-case**.
3. Fill in the journey, steps, and expected result.

The team turns the issue into a feature file. An undefined step fails the run until a developer implements it in `e2e/playwright/steps/`.

## Creating a feature and scenario

```gherkin
Feature: Screen loading

  Scenario: Screen loads
    Given I visit "/"
    Then I can read "Waste Plus"
```

A description sits one level below `Feature`; steps sit one level below `Scenario`. Quote variable values and copy step wording from the [Step Reference](step-reference).

## Authentication tags

Place the tag directly above `Scenario`. The `setup` project performs the real CSS SSO login before journeys run; scenarios reuse that session.

```gherkin
@loginAsBCeID
Scenario: Search as a business user
  Given I visit "/search"
  Then I can read "Search"
```

| Tag | Session |
| --- | --- |
| `@loginAsIDIR` | IDIR through Entra with TOTP |
| `@loginAsBCeID` | Business BCeID |
| `@chromeOnly` | Chromium-only checks, including Lighthouse |

Authenticated scenarios start on `/search`. Add `Given I visit "/some/path"` when another page is needed. Credentials come from the package's git-ignored `.env` or CI secrets; see the [Developer Guide](developer-guide).

## Running a focused feature

```bash
cd e2e
npm ci
npx playwright install chromium
PW_FEATURES=features/screen-load.feature npx bddgen && npx playwright test
```

## See also

- [Step Reference](step-reference) — all registered steps.
- [Developer Guide](developer-guide) — setup, projects, and CI.
