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

## See also

- [Writing Test Scenarios](writing-test-scenarios.md) — how to create features and scenarios.
- [Developer Guide](developer-guide.md) — environment setup and implementation details.
