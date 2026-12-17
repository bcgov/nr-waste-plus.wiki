# Playwright BDD Step Reference

This page lists the Gherkin steps registered by the e2e runner. Steps are grouped by category. Copy them exactly; only the quoted values change.

Step definitions live in `e2e/playwright/steps/*.steps.ts`. A definition declares its variables as `{string}` or `{int}` placeholders, which is why every text value in a feature file is wrapped in double quotes.

> Steps work with `Given`, `When`, `Then`, `And`, or `But`. The keyword does not change the implementation.

## Variables

| Kind       | Meaning                         | Example                         |
| ---------- | ------------------------------- | ------------------------------- |
| Input      | Data to type, select, or assert | `"James"`, `"/search"`          |
| Field name | Visible label of a form control | `"First name"`, `"Client type"` |

Field names must match the label on screen, including case.

## Navigation and API setup

| Step                                                                             | Variables                                    | What it does                               |
| -------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------ |
| `I visit {input}`                                                                | Path                                         | Opens a path and waits for the app shell   |
| `the client filter for {string} should be visible`                               | Client number                                | Asserts the client filter chip             |
| `the reporting unit API for {string} returns the {string} district average unit` | Reporting unit id, `coast` or interior grade | Stubs the reporting-unit response          |
| `the block details API for {string} returns the {string} block`                  | `ruId/blockId`, `legacy` or draft state      | Stubs the block-details response           |
| `the reporting unit API for {string} returns no grade`                           | Reporting unit id                            | Removes `grade` from a real response       |
| `the API for {string} returns the JSON fixture {string}`                         | URL pattern, repo-root-relative fixture path | Stubs any endpoint with a 200 JSON fixture |
| `I should be on {string}`                                                        | URL or path                                  | Asserts the current URL                    |

`I visit` uses a document navigation, so the runner waits for `#root` to fill. The rate-limit guard inserts a gap before the load. See [Reusable step vocabulary](#reusable-step-vocabulary) for the two generic steps above and the scoped assertions below.

## Text and tabs

| Step                                                      | Variables                   | What it does                                                        |
| --------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------- |
| `I can read {input}`                                      | Visible text                | Asserts text is visible; opens `/search` first if the page is blank |
| `I cannot see {input}`                                    | Absent text                 | Asserts no matching text exists                                     |
| `I wait for the text {input} to appear`                   | Expected text               | Waits for text to become visible                                    |
| `I wait for the text {input} to appear after {input}`     | Text, response URL fragment | Waits for a response, then asserts text                             |
| `the {input} tab should be selected`                      | Tab name                    | Asserts `aria-selected="true"`                                      |
| `the {string} field should show {string}`                 | Field label, value          | Asserts a read-only field value                                     |
| `the {string} table row {string} should contain {string}` | Table, row label, value     | Asserts a scoped table-row value                                    |
| `the validation message {string} should be visible`       | Exact message               | Asserts visible validation text                                     |

The response fragment in the fourth step replaces the old Cypress intercept alias. Use part of the request URL, for example `/api/search`.

## Buttons and controls

| Step                                               | Variables               | What it does                                           |
| -------------------------------------------------- | ----------------------- | ------------------------------------------------------ |
| `I click on the {input} button`                    | Button name or label    | Clicks a button or link with the ordered locator probe |
| `I click on the {input} link`                      | Link name               | Clicks a link                                          |
| `I search`                                         | —                       | Clicks Search and waits for results                    |
| `I select the client {string}`                     | Client number           | Selects a client from the header panel                 |
| `I select the district {string}`                   | District name           | Selects a district from the header panel               |
| `I select no client`                               | —                       | Clears the client selection                            |
| `no client should be selected`                     | —                       | Asserts no client is selected                          |
| `I close the profile panel`                        | —                       | Closes the header profile panel                        |
| `I click on the theme toggle`                      | —                       | Switches light and dark mode                           |
| `the theme toggle should offer {input} mode`       | Target mode             | Asserts the toggle's accessible label                  |
| `the app is in light mode`                         | —                       | Puts the app in light mode before a check              |
| `the profile settings button should show {string}` | Action label            | Asserts the profile menu label                         |
| `the {string} link should point to {string}`       | Link name, URL fragment | Asserts the link destination                           |

Button lookup tries `data-testid`, `aria-label`, visible text, submit values, and Carbon icon-only buttons before falling back to role-based locators.

## Inputs

| Step                                           | Variables           | What it does                                                        |
| ---------------------------------------------- | ------------------- | ------------------------------------------------------------------- |
| `I type {input} into the {input} input`        | Text, field label   | Types with key events so debounce and Carbon comboboxes behave      |
| `I clear the {input} input`                    | Field label         | Clears and blurs the field                                          |
| `the {input} input should contain {input}`     | Field label, value  | Asserts the field value                                             |
| `I type {input} into the {input} autocomplete` | Text, field label   | Waits for `/api/search/reporting-units-users`, then picks the match |
| `I select {input} from the {input} dropdown`   | Option, field label | Opens a Carbon dropdown and selects an option                       |
| `I toggle the {input} switch on`               | Switch label        | Turns a switch on                                                   |
| `I toggle the {input} switch off`              | Switch label        | Turns a switch off                                                  |
| `no switch should be visible`                  | —                   | Asserts there are no switches on the page                           |
| `the {string} checkbox should be required`     | Checkbox name       | Asserts the required attribute                                      |
| `I check the {string} checkbox`                | Checkbox name       | Checks the box                                                      |
| `the {string} checkbox should be checked`      | Checkbox name       | Asserts the checked state                                           |

Input lookup resolves labels through the associated `<label>`, `id`, `name`, `data-testid`, `placeholder`, `aria-label`, and Carbon containers.

## Reusable step vocabulary

playwright-bdd defines the steps below in the shared category files under `e2e/playwright/steps/`: `common.steps.ts`, `text.steps.ts`, `input.steps.ts`, and `button.steps.ts`. Cypress is no longer used here. The project does not register older Cypress-era step names. Each phrase is generic and takes its URL, fixture path, label, or value from the scenario.

The feature file `e2e/features/block_details_p1b.feature` is deliberately domain-specific. Its block URLs, fixture paths, and values such as `TM-PRIMARY` and `1.23` belong in the scenario. They do not belong in a step definition. The nine steps below are reusable across features.

playwright-bdd registers each phrase once. `Given`, `When`, `Then`, `And`, and `But` all resolve to the same definition. Every example below comes from `e2e/features/block_details_p1b.feature`.

### `common.steps.ts`

#### `the API for {string} returns the JSON fixture {string}`

- Purpose: stub any URL pattern with a 200 response whose body comes from a JSON fixture.
- Example: `Given the API for "**/api/codes/harvest-statuses*" returns the JSON fixture "frontend/stub/__files/codes/harvest-statuses.json"`
- Oracle: `page.route(urlPattern, ...)` fulfils with status `200`, `contentType: "application/json"`, and the fixture body.
- Caveat: the fixture path is relative to the repository root. The step resolves it with `nodePath.resolve(process.cwd(), "..", fixture)`, so it works from the `e2e/` working directory.

#### `I should be on {string}`

- Purpose: assert the current URL after an action such as Save or Submit.
- Example: `Then I should be on "/reporting-units/1000000001"`
- Oracle: `toHaveURL(new URL(url, baseURL).toString())`.
- Caveat: `toHaveURL` accepts a string or RegExp, not a URL object. The step calls `.toString()`. A relative path resolves against `baseURL`.

### `text.steps.ts`

#### `the {string} field should show {string}`

- Purpose: assert the value of a read-only field.
- Example: `Then the "Primary logging complete" field should show "2024-05-01"`
- Oracle: `toHaveText` on the `<dd>` beside the `<dt>` whose text matches the label.
- Caveat: Carbon's readonly `<dt>` carries the label in `aria-label`, but the `term` role does not expose it as a queryable name. The step uses `getByRole('term').filter({ hasText: label }).first().locator('..').getByRole('definition')`.

#### `the {string} table row {string} should contain {string}`

- Purpose: assert a value inside a named table row.
- Example: `Then the "Waste assessment area summary table" table row "Secondary mark" should contain "1.23"`
- Oracle: `toContainText` on the first matching row inside `getByRole('table', { name })`.
- Caveat: the row filter uses a page-rooted `getByRole('cell', { name: row })` locator. A table-rooted cell locator looks for a nested table inside the row and never matches.

#### `the validation message {string} should be visible`

- Purpose: assert exact visible validation text.
- Example: `Then the validation message "Primary logging complete date is required." should be visible`
- Oracle: `toBeVisible()` on the first `getByText(message, { exact: true })`.
- Caveat: the PLC required message appears only after the field value actually changes. The scenario types a date and then clears it. This differs from the a11y step `the error message {string} should be announced`, which checks a live region.

### `input.steps.ts`

#### `the {string} checkbox should be required`

- Purpose: assert the required attribute on a checkbox.
- Example: `Then the "I hereby certify that none of the above conditions apply to this block" checkbox should be required`
- Oracle: `toHaveAttribute('required', '')` on `getByRole('checkbox', { name })`.
- Caveat: this checks the attribute only. Use `the validation message {string} should be visible` for visible validation text.

#### `I check the {string} checkbox`

- Purpose: check a checkbox so the checked-state assertion can run.
- Example: `When I check the "I hereby certify that none of the above conditions apply to this block" checkbox`
- Oracle: asserts the box is visible, then checks it.
- Caveat: the step uses `check({ force: true })` because Carbon's decorative label intercepts pointer events.

#### `the {string} checkbox should be checked`

- Purpose: assert the checked state of a checkbox.
- Example: `Then the "I hereby certify that none of the above conditions apply to this block" checkbox should be checked`
- Oracle: `toBeChecked()` on `getByRole('checkbox', { name })`.
- Caveat: this is an assertion only. Drive the state with `I check the {string} checkbox` first.

### `button.steps.ts`

#### `the {string} link should point to {string}`

- Purpose: assert where a link points.
- Example: `Then the "Legacy data" link should point to "waste101ReportUnitDetailsAction.do?dataBean.p_reporting_unit_id=34752"`
- Oracle: `toHaveAttribute('href', expect.stringContaining(fragment))` on the link with that exact accessible name.
- Caveat: the second value is a substring of the href, not the full URL.

## Accessibility and keyboard navigation

These steps use `axe-playwright` for scans and Playwright keyboard events for focus checks.

| Step                                                         | Variables                   | What it does                                          |
| ------------------------------------------------------------ | --------------------------- | ----------------------------------------------------- |
| `the page should have no accessibility violations`           | —                           | Scans the whole page with axe                         |
| `the {input} region should have no accessibility violations` | Region name or selector     | Scans one region                                      |
| `I press {input} {input} times`                              | Key, count                  | Sends repeated key presses                            |
| `the {input} input should be focused`                        | Field label                 | Asserts focus                                         |
| `the skip link should target an existing main landmark`      | —                           | Checks the skip-link target                           |
| `I activate the skip link with the keyboard`                 | —                           | Activates the skip link                               |
| `focus should be on the main landmark`                       | —                           | Asserts the main landmark has focus                   |
| `the clients page controls should be keyboard focusable`     | —                           | Checks keyboard reachability of clients-page controls |
| `the page should have at least one ARIA live region`         | —                           | Asserts a live region exists                          |
| `the {input} live region should announce {input}`            | Region, text                | Checks a specific live region                         |
| `the screen reader announcement should include {input}`      | Text                        | Searches all live regions                             |
| `the page should announce itself on load as {input}`         | Text                        | Checks title, heading, or landmark label              |
| `the {input} region should have a valid heading hierarchy`   | Region                      | Checks for skipped heading levels                     |
| `the focus order should be {input}`                          | Comma-separated labels      | Checks Tab order                                      |
| `the {input} input should be announced as {input}`           | Identifier, accessible name | Checks an input's accessible name                     |
| `the error message {input} should be announced`              | Error text                  | Checks `role=alert` and live regions                  |

Region names `main`, `header`, `footer`, `navigation`/`nav`, and `form` map to selectors. CSS selectors, `aria-label` values, `data-testid`, and `role=region` labels also work.

## Lighthouse and UX quality

These steps run only in the dedicated `lighthouse` project, in Chromium, against the authenticated page. Tag scenarios `@chromeOnly` when you narrow a run with `PW_FEATURES`.

| Step                                                        | Variables                                | What it does                                        |
| ----------------------------------------------------------- | ---------------------------------------- | --------------------------------------------------- |
| `the lighthouse score should be at least:`                  | Two-column table of category and minimum | Audits the page and asserts each category threshold |
| `the lighthouse metric {string} should be at most {string}` | Metric alias, maximum value              | Asserts a metric against a maximum                  |
| `the UX quality score should be acceptable`                 | —                                        | Applies the standard category and metric thresholds |

Metric aliases include `ttfb`, `lcp`, `fcp`, `cls`, and `tbt`. Category names include `performance`, `accessibility`, `best-practices`, and `seo`.

```gherkin
@loginAsBCeID @chromeOnly
Scenario: Lighthouse category thresholds from table
  Given I visit "/search"
  Then the lighthouse score should be at least:
    | performance    | 75 |
    | accessibility  | 90 |
    | best-practices | 90 |
    | seo            | 80 |
```

Older Cypress-era steps such as `the page should load quickly`, `the lighthouse {input} score should be above {input}`, and `the lighthouse metrics should be at most:` are no longer registered. Use the three steps above.

## UI/UX style and design tokens

| Step                                                            | Variables                               | What it does                            |
| --------------------------------------------------------------- | --------------------------------------- | --------------------------------------- |
| `the {input} {input} should have {input} as {input}`            | Text, element type, CSS property, value | Asserts a computed CSS property         |
| `the {input} {input} should use the {input} class`              | Text, element type, CSS class           | Asserts a CSS class                     |
| `the {input} {input} should have {input} {input}`               | Text, element type, token, property     | Compares a property with a design token |
| `the design tokens {string} should be defined`                  | Comma-separated token names             | Checks that tokens resolve              |
| `the {input} {input} should meet {input} standard for contrast` | Text, element type, `A`/`AA`/`AAA`      | Checks contrast ratio                   |

Element types include `button`, `heading`, `link`, `input`, `text`, `section`, `image`, and `card`. Results are recorded as quality events and rendered by the quality reporter.

## Authentication steps

| Step                                                               | Variables      | What it does                                            |
| ------------------------------------------------------------------ | -------------- | ------------------------------------------------------- |
| `I am presented with a sign-in challenge or an unauthorized error` | —              | Checks that an unauthenticated visitor is challenged    |
| `the profile email should match the configured {string}`           | Credential key | Checks the profile panel against the configured account |

Two tags select the session seeded by the `setup` project: `@loginAsIDIR` and `@loginAsBCeID`. No login step belongs in a feature file. See [Writing Playwright BDD Scenarios](Writing-Playwright-BDD-Scenarios).

## See also

- [Writing Playwright BDD Scenarios](Writing-Playwright-BDD-Scenarios) — feature and scenario structure.
- [Playwright Developer Guide](Playwright-Developer-Guide) — projects, fixtures, and reporting.
- [Playwright BDD Step Reference](step-reference) KB summary — short companion overview.
