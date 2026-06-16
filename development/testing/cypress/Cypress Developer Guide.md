# Developer Guide

This guide covers everything a developer needs to set up, run, and extend the Cypress end-to-end test suite.

## Project structure

```
cypress/
├── cypress.config.ts          # Cypress configuration (env vars, plugins, reporter)
├── package.json               # Dependencies and npm scripts
├── tsconfig.json              # TypeScript configuration
├── .env                       # Local credentials (git-ignored, create manually)
├── README.md                  # Quick start guide
├── summary.md                 # Generated test summary (after run)
├── cypress/
│   ├── e2e/                   # Feature files (.feature)
│   ├── fixtures/              # Static test data
│   ├── screenshots/           # Auto-captured failure screenshots
│   ├── videos/                # Recorded test videos
│   └── support/
│       ├── commands.ts        # Custom Cypress commands (UI/UX checks)
│       ├── cypress.d.ts       # TypeScript declarations for custom commands
│       ├── e2e.ts             # Support entry point
│       ├── helpers/           # Helper modules
│       │   ├── index.ts
│       │   ├── a11y.helpers.ts
│       │   ├── designTokens.helpers.ts
│       │   ├── elements.helpers.ts
│       │   ├── general.helpers.ts
│       │   ├── input.helpers.ts
│       │   ├── lighthouse.helpers.ts
│       │   ├── tokens.helpers.ts
│       │   └── uxui.helpers.ts
│       └── step_definitions/  # Shared step definitions
│           ├── hooks/               # Hooks
│           │   ├── index.ts
│           │   ├── browser.hooks.ts   # Browser hooks (@chromeOnly)
│           │   └── logins.hooks.ts    # Authentication hooks
│           └── steps/               # Step definitions
│               ├── a11y.steps.ts         # Accessibility checks
│               ├── button.steps.ts       # Button interactions
│               ├── common.steps.ts       # Navigation
│               ├── designTokens.steps.ts # Design token validation
│               ├── input.steps.ts        # Form inputs and selections
│               ├── lighthouse.steps.ts   # Lighthouse/performance checks
│               ├── text.steps.ts         # Text assertions
│               └── uiux.steps.ts         # UI/UX quality checks
├── scripts/                   # Report generation scripts
│   ├── parse-report.js        # Main report parser
│   ├── modules/               # Report modules
│   │   ├── accessibilityModule.js
│   │   ├── lighthouseModule.js
│   │   ├── mochawesomeModule.js
│   │   └── uiuxModule.js
│   ├── parsers/               # JSON parsers
│   │   └── mochawesomeParser.js
│   └── renderers/             # Output renderers
│       └── markdownWriter.js
└── reports/                   # Generated reports (after run)
    ├── mochawesome/           # Test results JSON
    ├── a11y/                  # Accessibility results JSON
    ├── lighthouse/            # Lighthouse results JSON
    └── uiux/                  # UI/UX results JSON
```

## Environment variables

The test suite requires credentials to authenticate during login hooks. They are loaded via `dotenv` in `cypress.config.ts` and exposed through `Cypress.env()`.

| Variable             | Description                  |
| ------------------- | ---------------------------- |
| `idir_username`      | Username for the IDIR login  |
| `idir_password`      | Password for the IDIR login  |
| `bceid_username`     | Username for the BCeID login |
| `bceid_password`     | Password for the BCeID login |
| `MOCHAWESOME_REPORT` | Enable mochawesome JSON output |

The `baseUrl` is **not** an environment variable — it is passed directly to Cypress via the `--config` flag (see [Running the tests](#running-the-tests)).

### Local development — `.env` file

Create a `.env` file in the `cypress/` directory (it is git-ignored):

```env
idir_username=your_idir_username
idir_password=your_idir_password
bceid_username=your_bceid_username
bceid_password=your_bceid_password
MOCHAWESOME_REPORT=true
```

> [!NOTE]
> Environment variables in the `.env` file use **lowercase** names (`idir_username`, `bceid_username`). The Cypress configuration reads these directly.

### GitHub Actions workflow

In CI, the same variables must be available as **repository secrets**. The workflow uses the `CYPRESS_` prefix for environment variables when using the `cypress-io/github-action`:

```yaml
jobs:
  cypress:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6

      - name: Run Cypress tests
        uses: cypress-io/github-action@v5
        working-directory: cypress
        env:
          CYPRESS_baseUrl: https://${{ vars.BASE_URL }}
          CYPRESS_idir_username: ${{ secrets.IDIR_USERNAME }}
          CYPRESS_idir_password: ${{ secrets.IDIR_PASSWORD }}
          CYPRESS_bceid_username: ${{ secrets.BCEID_USERNAME }}
          CYPRESS_bceid_password: ${{ secrets.BCEID_PASSWORD }}
          MOCHAWESOME_REPORT: true
        with:
          browser: chrome
```

> [!TIP]
> Store credentials in **GitHub Secrets** (Settings → Secrets and variables → Actions) and the base URL in **GitHub Variables** so it can be changed without a code commit.

## Creating a feature file

Create a new file with the `.feature` extension inside `cypress/cypress/e2e/`. Feature files use Gherkin syntax.

```gherkin
Feature: User Registration
  As a new user
  I want to register on the website
  So that I can access exclusive content
```

For the basics of writing features and scenarios, see [[Writing-Cypress-Test-Scenarios|Writing Test Scenarios]].

## Step definitions structure

Step definitions are the TypeScript implementation of Gherkin steps. Shared step definitions live in `cypress/cypress/support/step_definitions/` and are organized by concern:

| File | Responsibility |
| --- | --- |
| `steps/common.steps.ts` | Navigation (`I visit ...`) |
| `steps/text.steps.ts` | Text assertions (`I can read ...`, `I cannot see ...`, `I wait for ...`) |
| `steps/button.steps.ts` | Button clicks (`I click on ...`, `I search`) |
| `steps/input.steps.ts` | Form inputs (`I type ...`, `I clear ...`, `I select ...`) |
| `steps/a11y.steps.ts` | Accessibility checks (axe, keyboard navigation) |
| `steps/lighthouse.steps.ts` | Lighthouse/perceived performance checks |
| `steps/uiux.steps.ts` | UI/UX style checks |
| `steps/designTokens.steps.ts` | Design token validation |
| `hooks/browser.hooks.ts` | Browser hooks (`@chromeOnly`) |
| `hooks/logins.hooks.ts` | Authentication hooks (`@loginAsIDIR`, `@loginAsBCeID`) |

When adding a new shared step, place it in the most appropriate file above.

## Running the tests

### With the Cypress UI (interactive)

```bash
# Against localhost:3000
npm run cy:open:local
```

### Headless (CI-friendly)

```bash
# Against localhost (127.0.0.1:3000)
npm run cy:run:local

# Against localhost with JSON report generation
npm run cy:run:md:local
```

### Running with a custom URL

```bash
# Interactive mode
npx cypress open --config "baseUrl=https://your-app-url.example.com"

# Headless mode
npx cypress run --config "baseUrl=https://your-app-url.example.com"
```

You can target either the deployed application or a local environment. Ideally the results should be the same in both cases.

## Test results, summary, and report generation

After execution, Cypress generates artifacts as proof of the run:

- **Screenshots** — captured automatically on failure (in `cypress/cypress/screenshots/`)
- **Videos** — recorded for each spec file (in `cypress/cypress/videos/`)
- **Mochawesome JSON** — machine-readable test results (`reports/mochawesome/`)
- **Accessibility JSON** — accessibility checks metadata (`reports/a11y/`)
- **Lighthouse JSON** — Lighthouse audits (`reports/lighthouse/`)
- **UI/UX JSON** — UI/UX quality checks (`reports/uiux/`)
- **summary.md** — markdown summary for GitHub Actions or manual review

### Summary generation

The `summary.md` file combines all report data into a human-readable markdown format. It includes:

- **Test summary** — total tests, passed, failed, pending, skipped, and duration
- **Accessibility checks** — checks executed and violations found
- **Lighthouse Quality Report** — performance, accessibility, best-practices, SEO scores per path
- **UI/UX Report Summary** — violations by taxonomy (typography, color, spacing, border)
- **Other failed tests** — list of failed tests with error messages

Generate the summary by running:

```bash
# Generate summary.md from reports
npm run report:md
```

The summary script is located at `cypress/scripts/parse-report.js` and uses these modules:

| Module | Purpose |
| --- | --- |
| `scripts/parse-report.js` | Main entry point, orchestrates all modules |
| `scripts/modules/mochawesomeModule.js` | Parses test results and generates summary table |
| `scripts/modules/accessibilityModule.js` | Parses a11y results and generates violations table |
| `scripts/modules/lighthouseModule.js` | Parses Lighthouse results and generates scores table |
| `scripts/modules/uiuxModule.js` | Parses UI/UX results and generates violations by scenario |
| `scripts/parsers/mochawesomeParser.js` | Parses mochawesome JSON files |
| `scripts/renderers/markdownWriter.js` | Writes markdown output to file |

### Running tests with report generation

```bash
# Run tests and generate JSON reports (without summary)
npm run cy:run:local

# Run tests and generate JSON reports AND summary markdown
npm run cy:run:md:local
```

### CI Integration

In GitHub Actions, the summary is appended to the workflow run:

```bash
cat cypress/summary.md >> "$GITHUB_STEP_SUMMARY"
```

> [!NOTE]
> When a feature file has a step without a corresponding step definition, the test will fail. **Don't panic** — this is expected when adding new instructions. A developer will be notified to implement the missing step.

## See also

- [[Writing-Cypress-Test-Scenarios|Writing Test Scenarios]] — guide for non-technical users.
- [[Cypress-Step-Reference|Step Reference]] — full list of available step instructions.
- [[Cypress-UX-UI-Guide-For-Developers|UX/UI Guide]] — technical details for UI/UX checks implementation.
- [[Cypress-UX-UI-Guide|UX/UI Guide]] — overview of UI/UX quality checks for designers.
