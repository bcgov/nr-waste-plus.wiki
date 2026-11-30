---
title: "Playwright Developer Guide"
type: guide
domain: testing
framework: playwright-bdd
tags: [playwright, playwright-bdd, e2e, configuration, ci, lighthouse, reporting]
created: 2026-07-14
updated: 2026-11-28
---

# Playwright Developer Guide

Setup and internals for the standalone `e2e` package.

## Layout

```text
e2e/
├── features/                 # Gherkin .feature files
├── playwright/
│   ├── auth/                 # CSS SSO setup, session state, TOTP
│   ├── fixtures/             # Fixtures and quality recorders
│   ├── reporters/quality/    # Zod schemas, reporter, renderers
│   ├── steps/                # Shared step definitions
│   └── support/              # Locators, axe, Lighthouse, tokens
└── playwright.config.ts
```

`bddgen` generates one spec directory per project so concurrent projects cannot overwrite each other's output.

## Commands

```bash
cd e2e
npm ci
npx playwright install chromium
npx bddgen && npx playwright test
PW_FEATURES=features/screen-load.feature npx bddgen && npx playwright test
npm run test:reporters
```

`PW_FEATURES` is a comma-separated list of feature paths. Without it, `DEFAULT_FEATURES` in `playwright.config.ts` supplies the list. Node 22.19 or newer is required.

## Credentials

The package reads its git-ignored `.env`. CI passes repository secrets as environment variables.

| Variable | Purpose |
| --- | --- |
| `idir_username`, `idir_password`, `idir_totp_secret` | IDIR login through Entra with TOTP |
| `bceid_username`, `bceid_password` | Business BCeID login |
| `CYPRESS_baseUrl` | Deployed frontend URL, kept for compatibility |
| `E2E_BASE_URL` | Alternative base URL |

URL precedence is `CYPRESS_baseUrl` → `E2E_BASE_URL` → `http://localhost:3000`. Do not commit credential values or `.auth` state.

## Projects

| Project | Role |
| --- | --- |
| `setup` | Real CSS SSO login for IDIR and Business BCeID, plus logout teardown |
| `journeys` | Ordinary BDD journeys |
| `logouts` | Logout journey as teardown |
| `lighthouse` | Authenticated audits on port 9333 |

Workers stay at 1 because the Silver route rate-limits per client IP. Retries are 2 in CI and 0 locally. Trace and video are off; screenshots are kept on failure only.

## Lighthouse

`runLighthouse` passes the authenticated Playwright page as Lighthouse's fourth argument on port 9333. The SSO session travels with the page, so no CDP injection is needed. Thresholds remain performance 75, accessibility 90, best practices 90, SEO 80; TTFB 95, CLS 0.1, LCP 2500. Events store the redacted `finalUrl` from LHR `finalDisplayedUrl` and `documentTitle`.

## Reporting and CI

Steps attach Zod-validated `quality:a11y`, `quality:uiux`, and `quality:lighthouse` events. `QualityReporter` writes JSON and `summary.md` under `reports/quality/`. A workflow step appends `summary.md` to `$GITHUB_STEP_SUMMARY` once, under `if: always()`. Native HTML, JSON, JUnit, GitHub, and timeline reports run alongside it. Blob output is retained; sharding is off.

The blocking pull-request check runs through `pr-open.yml` (`Tests`) into `.automated-tests.yml` (`User flow test`): 57 tests in about 2–3 minutes. A secret-leak scan runs over report artifacts before upload.

## See also

- [Step Reference](step-reference) — registered steps.
- [Writing Scenarios](writing-scenarios) — feature conventions.
