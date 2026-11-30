# Directory Update Log

## 2026-11-30

- **Update**: corrected the quality reporter description in the [Developer Guide](/kb/testing/playwright-bdd/developer-guide.md) and [Quality Events](/kb/testing/playwright-bdd/ux-ui-developers.md). The reporter writes `summary.md` only; a workflow step appends it to `$GITHUB_STEP_SUMMARY`. Renderers now run six sections in `SECTION_ORDER`.
- **Navigation**: the package is `e2e/` (`nr-waste-plus-e2e`), not `user-journeys/`; the `frontend/e2e-sso` hand-off was removed earlier, so no live page refers to it.

## 2026-11-28

- **Retire Cypress concepts**: retitled the knowledge-base guides for the Playwright BDD runner and refreshed frontmatter, tags, and links.
- **Update**: [Developer Guide](/kb/testing/playwright-bdd/developer-guide.md) now describes the `user-journeys` package, CSS SSO setup project, quality events, and the blocking CI gate.
- **Navigation**: renamed the folder from `cypress` to `playwright-bdd` and regenerated the local index.

## 2026-09-11

- Regenerated index.md to strict OKF format.
