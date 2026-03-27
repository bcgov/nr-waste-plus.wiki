# Step Reference

This page lists every pre-defined step instruction available for writing Gherkin test scenarios. These steps should be used **as-is**, without changing the case of any letter, except for the variable placeholders.

## Variables

A variable is a piece of information passed into a step. Every variable should be wrapped in double quotes (`"`).

There are two types of variables:

| Type | Purpose | Examples |
| --- | --- | --- |
| **Input** | The actual data you want to select or insert | `"James"`, `"Individual"`, `"/landing"` |
| **Field name** | Identifies a field in the form based on its label | `"First name"`, `"Client type"` |

**Field name** variables must match the exact name and casing shown on the form, otherwise the test won't be able to find the field.

> [!IMPORTANT]
> The steps below can be used with any of the Gherkin keywords: `Given`, `When`, `Then`, `And`, or `But`. They are **case sensitive** and should be used exactly as written.

## Available steps

### Navigation

| Step | Variables | Description | Example |
| --- | --- | --- | --- |
| I visit {input} | `input` — the URL path | Navigate to a specific URL path | I visit "/landing" |

### Assertions

| Step | Variables | Description | Example |
| --- | --- | --- | --- |
| I can read {input} | `input` — text on the screen | Assert that a specific text is visible on the screen | I can read "Create new client" |
| I cannot see {input} | `input` — content that should be absent | Assert that a specific text or component is **not** on the screen | I cannot see "Error" |
| I wait for the text {input} to appear | `input` — text to wait for | Wait for a specific text to become visible | I wait for the text "Success" to appear |
| I wait for the text {input} to appear after {input} | `input` — text to wait for, `input` — intercepted request name | Wait for a request to complete, then wait for text to appear | I wait for the text "Success" to appear after "submit" |
| the element {input} should be focused | `input` — label/text for the target element | Assert that the target element currently has keyboard focus | the element "Facility Name" should be focused |

### Buttons

| Step | Variables | Description | Example |
| --- | --- | --- | --- |
| I click on the {field name} button | `field name` — text/name of the button | Find and click a button | I click on the "Next" button |
| I search | — | Click the search button and wait for results to load | I search |

### Inputs

| Step | Variables | Description | Example |
| --- | --- | --- | --- |
| I type {input} into the {field name} input | `input` — data to insert, `field name` — based on label | Insert data into an input text field | I type "James" into the "First name" input |
| I clear the {field name} input | `field name` — based on label | Clear the content of an input text field | I clear the "First name" input |

### Dropdowns and autocomplete

| Step | Variables | Description | Example |
| --- | --- | --- | --- |
| I select {input} from the {field name} dropdown | `input` — option to select, `field name` — based on label | Select an option from a filterable dropdown | I select "Individual" from the "Client type" dropdown |
| I type {input} into the {field name} autocomplete | `input` — data to type, `field name` — based on label | Type into an autocomplete field, wait for API results, and select the matching option | I type "Smith" into the "Contact name" autocomplete |

### Accessibility and keyboard navigation

| Step | Variables | Description | Example |
| --- | --- | --- | --- |
| the page should have no accessibility violations | — | Run an accessibility check on the whole page | the page should have no accessibility violations |
| the {input} region should have no accessibility violations | `input` — region selector or label | Run an accessibility check on a specific region | the "main" region should have no accessibility violations |
| the page should have at least one ARIA live region | — | Assert that at least one ARIA live region exists | the page should have at least one ARIA live region |
| the {input} live region should announce {input} | `input` — region, `input` — expected announcement | Assert a live region announces specific text | the "status" live region should announce "Saved" |
| the screen reader announcement should include {input} | `input` — expected text | Assert any live region includes the text | the screen reader announcement should include "Success" |
| the page should announce itself on load as {input} | `input` — expected announcement | Assert the page announces itself as expected on load | the page should announce itself on load as "Dashboard" |
| the {input} region should have a valid heading hierarchy | `input` — region selector or label | Assert heading order in a region is valid | the "main" region should have a valid heading hierarchy |
| the focus order should be {input} | `input` — comma-separated list of labels | Assert tab order matches expected | the focus order should be "First name, Last name, Submit" |
| the {input} input should be focused | `input` — label/text for the input | Assert that the input is focused | the "Email" input should be focused |
| the {input} input should be announced as {input} | `input` — input identifier, `input` — expected label | Assert input's accessible name matches | the "Email" input should be announced as "Email address" |
| the error message {input} should be announced | `input` — error text | Assert error message is announced to screen readers | the error message "Invalid email" should be announced |
| I press {input} {input} times | `input` — key, `input` — number of times | Simulate pressing a key multiple times | I press "Tab" 3 times |

---

## Lighthouse and UX quality

> **Note:** All Lighthouse steps are only available when running tests in Chrome, due to Lighthouse's browser support. Scenarios using these steps should be tagged with `@chromeOnly`.

| Step | Variables | Description | Example |
| --- | --- | --- | --- |
| the Lighthouse score should be at least: | Data table with metric and minimum value | Run Lighthouse and assert category/metric minimum thresholds from a table | Then the Lighthouse score should be at least: (performance=80, accessibility=90, best-practices=90, seo=80) |
| the page should load quickly | — | Run Lighthouse and assert quick-load targets (performance plus TTFB/LCP/CLS thresholds) | the page should load quickly |
| the page should be mobile friendly | — | Run Lighthouse in mobile mode and assert mobile-focused thresholds | the page should be mobile friendly |
| the page should follow best practices | — | Assert Lighthouse best-practices score is high enough | the page should follow best practices |
| the page should be accessible to most users | — | Assert Lighthouse accessibility score is high enough | the page should be accessible to most users |
| the UX quality score should be acceptable | — | Assert combined UX thresholds (performance, accessibility, best practices, SEO + key metrics) | the UX quality score should be acceptable |
| the Lighthouse metric {input} should be at least {input} | `input` — metric name, `input` — minimum value | Assert a specific Lighthouse metric/category is at or above a threshold | the Lighthouse metric "performance" should be at least "85" |
| the Lighthouse metric {input} should be at most {input} | `input` — metric name, `input` — maximum value | Assert a specific Lighthouse metric is at or below a threshold (useful for timings like LCP/TTFB/CLS) | the Lighthouse metric "lcp" should be at most "2500" |

---

## Hooks

Hooks are special functions that run before or after scenarios to set up or tear down test state. They are not steps you write in your feature files, but they affect how tests run.

### Browser Hooks

| Tag | Description |
| --- | --- |
| @chromeOnly | Skips the scenario unless running in Chrome. Useful for browser-specific or Lighthouse tests. |

**Example usage:**

```gherkin
@chromeOnly
Scenario: Run Lighthouse audit in Chrome only
	When the page should load quickly
	Then the Lighthouse score should be at least:
		| performance    | 80 |
		| accessibility  | 90 |
```

### Login/Session Hooks

Some scenarios require a user to be logged in. The test suite uses hooks to handle login automatically using Cypress sessions. You do not need to write login steps in your feature files—just ensure the environment variables for credentials are set.

**How it works:**
- The login/session hook runs before scenarios that require authentication, establishing a session for the user type (e.g., IDIR, BCeID).
- Credentials are read from environment variables (e.g., `idir_username`, `idir_password`, `bceid_username`, `bceid_password`).
- The session is cached for the duration of the test run, so login is only performed once per user type.
- The hook will visit the landing page, perform the login steps, and validate the session.

**How to use:**
- You do not need to add any step to your feature file for login. The hook will run automatically if your scenario or background requires authentication.
- Make sure to set the appropriate environment variables before running tests.

**Example usage:**

```gherkin
Scenario: Authenticated user can access dashboard
	Given I visit "/dashboard"
	Then I can read "Welcome, user!"
```

> The login/session hook will ensure the user is logged in before the scenario runs. No explicit login step is needed.

---

If you need a new step or hook, check the `cypress/support/step_definitions/` folder for examples, or ask the team to add it for you.
| the page should have no accessibility violations | — | Run axe accessibility scan against the whole page and fail if any violations are found | the page should have no accessibility violations |
| the {input} region should have no accessibility violations | `input` — region selector/name | Run axe accessibility scan against a specific region (for example `main`, CSS selector, `aria-label`) | the "main" region should have no accessibility violations |
| I press {input} {input} times | `input` — key, `input` — number of presses | Press a keyboard key repeatedly using real keyboard events | I press "Tab" 3 times |
| the {input} input should be focused | `input` — label/text for the target input | Assert that a specific input is currently focused | the "Facility Name" input should be focused |
| the page should have at least one ARIA live region | — | Assert that at least one live announcement region exists (`aria-live`, `role=status`, `role=alert`, etc.) | the page should have at least one ARIA live region |
| the {input} live region should announce {input} | `input` — region name/selector, `input` — expected announcement text | Assert that a specific live region contains text that will be announced by screen readers | the "status" live region should announce "Search completed" |
| the screen reader announcement should include {input} | `input` — expected announcement text | Assert that any live region announcement includes the expected text | the screen reader announcement should include "Application saved" |
| the page should announce itself on load as {input} | `input` — expected page announcement text | Assert page identity is exposed on load (using title, main heading, or landmark label) | the page should announce itself on load as "Waste Plus" |
| the {input} region should have a valid heading hierarchy | `input` — region selector/name | Assert headings in the region do not skip levels (for example h2 → h4 is invalid) | the "main" region should have a valid heading hierarchy |
| the focus order should be {input} | `input` — comma-separated expected focus names | Assert keyboard Tab order matches the expected sequence | the focus order should be "Facility Name, Client type, Next" |
| the {input} input should be announced as {input} | `input` — input identifier, `input` — expected accessible label | Assert an input's accessible name matches expected spoken label | the "firstName" input should be announced as "First name" |
| the error message {input} should be announced | `input` — expected error text | Assert errors are present in announced regions (`role=alert`, `aria-live`, etc.) | the error message "First name is required" should be announced |

### Lighthouse and UX quality

| Step | Variables | Description | Example |
| --- | --- | --- | --- |
| the Lighthouse score should be at least: | Data table with metric and minimum value | Run Lighthouse and assert category/metric minimum thresholds from a table | Then the Lighthouse score should be at least: (performance=80, accessibility=90, best-practices=90, seo=80) |
| the page should load quickly | — | Run Lighthouse and assert quick-load targets (performance plus TTFB/LCP/CLS thresholds) | the page should load quickly |
| the page should be mobile friendly | — | Run Lighthouse in mobile mode and assert mobile-focused thresholds | the page should be mobile friendly |
| the page should follow best practices | — | Assert Lighthouse best-practices score is high enough | the page should follow best practices |
| the page should be accessible to most users | — | Assert Lighthouse accessibility score is high enough | the page should be accessible to most users |
| the UX quality score should be acceptable | — | Assert combined UX thresholds (performance, accessibility, best practices, SEO + key metrics) | the UX quality score should be acceptable |
| the Lighthouse metric {input} should be at least {input} | `input` — metric name, `input` — minimum value | Assert a specific Lighthouse metric/category is at or above a threshold | the Lighthouse metric "performance" should be at least "85" |
| the Lighthouse metric {input} should be at most {input} | `input` — metric name, `input` — maximum value | Assert a specific Lighthouse metric is at or below a threshold (useful for timings like LCP/TTFB/CLS) | the Lighthouse metric "lcp" should be at most "2500" |

## See also

- [Writing Test Scenarios](Cypress-Writing-Test-Scenarios) — how to create features and scenarios.
- [Developer Guide](Cypress-Developer-Guide) — environment setup and implementation details.
