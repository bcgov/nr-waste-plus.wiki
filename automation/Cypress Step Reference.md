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

## See also

- [Writing Test Scenarios](writing-test-scenarios.md) — how to create features and scenarios.
- [Developer Guide](developer-guide.md) — environment setup and implementation details.
