---
title: "Playwright Quality Events for Developers"
type: guide
domain: testing
framework: playwright
tags: [playwright, quality-events, zod, design-tokens, taxonomy, severity, reporting]
created: 2026-07-14
updated: 2026-11-28
---

# Playwright Quality Events for Developers

Internals of the UI/UX, accessibility, and Lighthouse reporting path.

## Event flow

A step calls a recorder fixture. The fixture adds base fields from `testInfo`, validates the event with a Zod schema, and attaches it through `testInfo.attach`:

```ts
await testInfo.attach(`quality:${kind}`, {
  body: JSON.stringify(event),
  contentType: "application/json",
});
```

`QualityReporter` reads those attachments at `onTestEnd`, aggregates them, and writes `reports/quality/` JSON plus `summary.md` at `onEnd`. No `cy.task()` calls or global arrays remain.

## Base fields

`schemaVersion`, `kind`, `feature`, `scenario`, `attempt` (retry number), and `recordedAt`.

| Kind | Type | Extra fields |
| --- | --- | --- |
| `a11y` | A11yEventSchema | `url`, optional `scope`, `violationCount`, axe violations with impact and help links |
| `uiux` | UiuxEventSchema | `event` (`check`/`violation`), `type`, `taxonomy`, optional `severity`, `property`, `expected`, `actual`, `element`, optional `selector` |
| `lighthouse` | LighthouseEventSchema | Category or metric value, threshold, comparison, pass flag, URL, `finalUrl`, `documentTitle`, Lighthouse options and config settings |

## Taxonomy and severity

`getTaxonomy` maps CSS properties to typography, color, spacing, border, layout, alignment, or contrast; unmatched properties fall back to `style`. `getSeverity` marks passed checks as `info`; violations use the taxonomy map: color and contrast are critical, typography and token problems major, spacing/border/layout minor.

UI/UX event types are `style-check`, `style-mismatch`, `token-missing`, `class-check`, and `class-mismatch`. `valuesMatch` normalizes colours and converts px/rem/em with a tolerance.

## Renderers

`renderQualityMarkdown` runs six renderers in the `SECTION_ORDER` sequence: summary, failures, a11y, uiux, lighthouse, gate. `aggregate.ts` merges events across retries and computes totals. Golden tests in `playwright/reporters/quality/*.test.ts` pin schema parsing, aggregation, and rendered output; run them with `npm run test:reporters`.

## Outputs

Quality JSON and `summary.md` live under `reports/quality/`. The native reporters add HTML, JSON, JUnit, GitHub, and timeline output. A workflow step appends `summary.md` to `$GITHUB_STEP_SUMMARY` under `if: always()`, scans artifacts for leaked credentials, and uploads the reports. Trace and video stay off because traces can capture tokens.

## File map

| File | Purpose |
| --- | --- |
| `playwright/fixtures/quality.ts` | Base fields and attach helper |
| `playwright/fixtures/{a11y,uiux,lighthouse}.fixture.ts` | Validated event recorders |
| `playwright/reporters/quality/schema.ts` | Zod schemas and schema version |
| `playwright/reporters/quality/aggregate.ts` | Collection and summaries |
| `playwright/reporters/quality/reporter.ts` | Reporter lifecycle |
| `playwright/reporters/quality/renderers/` | Markdown sections |
| `playwright/support/tokens.ts` | Token lookup and comparison |

## See also

- [Step Reference](step-reference) — style and token steps.
- [Developer Guide](developer-guide) — CI gate and Lighthouse setup.
