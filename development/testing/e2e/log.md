# Directory Update Log

## 2026-11-30

- **Update**: the quality report was redesigned. [User Journeys](/development/testing/e2e/User Journeys.md) and [Playwright Developer Guide](/development/testing/e2e/Playwright Developer Guide.md) describe one `# Quality summary` heading, verdict first (`**VERDICT: FAIL|WARN|PASS|NOT RUN**` plus reason), locked sections from `SECTION_ORDER`, plain status tokens, Lighthouse dedupe by path, scenario, and profile (latest attempt wins), and skipped tests as a verdict cause.
- **Update**: the reporter writes `e2e/reports/quality/summary.md` and no longer touches `$GITHUB_STEP_SUMMARY`. The workflow step appends it once under `if: always()`. Pages updated to match.
- **Fix (CI)**: CodeQL high-severity `js/incomplete-sanitization` on the Markdown table escape helper (`escapeCell`) was fixed by escaping both backslashes and pipes. CodeQL is green (run 46458054815).
- **Cleanup**: no live page mentions `frontend/e2e-sso` or `test:e2e:sso` now; the setup projects handle IDIR and BCeID login directly.

## 2026-11-28

- **Retire Cypress documentation**: rewrote the test guides for the Playwright and `playwright-bdd` runner in `user-journeys/`, including the step reference, developer guide, quality checks, and rationales.
- **Update**: recorded the Lighthouse investigation outcome on [User Journeys](/development/testing/e2e/User Journeys.md): authenticated-page handoff through Lighthouse's fourth argument, unchanged thresholds, and no CDP injection.
- **Navigation**: renamed the folder from `cypress` to `user-journeys` and refreshed the human and OKF indexes.

## 2026-09-11

- Regenerated index.md to strict OKF format.
