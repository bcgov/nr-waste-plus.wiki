# Developer Guide

This guide covers everything a developer needs to set up, run, and extend the Cypress end-to-end test suite.

## Project structure

```
cypress/
├── cypress.config.ts          # Cypress configuration (env vars, plugins, reporter)
├── package.json               # Dependencies and npm scripts
├── .env                       # Local credentials (git-ignored, create manually)
├── docs/                      # Documentation (this guide and others)
├── cypress/
│   ├── e2e/                   # Feature files (.feature) and specific step files (.ts)
│   ├── fixtures/              # Static test data
│   └── support/
│       ├── commands.ts        # Custom Cypress commands
│       └── step_definitions/  # Shared step definitions
│           ├── button_steps.ts
│           ├── common_steps.ts
│           ├── input_steps.ts
│           ├── loginsHooks.ts
│           └── text_steps.ts
```

## Environment variables

The test suite requires credentials to authenticate during login hooks. They are loaded via `dotenv` in `cypress.config.ts` and exposed through `Cypress.env()`.

| Variable           | Description                  |
| ------------------ | ---------------------------- |
| `idir_username`    | Username for the IDIR login  |
| `idir_password`    | Password for the IDIR login  |
| `bceid_username`   | Username for the BCeID login |
| `bceid_password`   | Password for the BCeID login |

The `baseUrl` is **not** an environment variable — it is passed directly to Cypress via the `--config` flag (see [Running the tests](#running-the-tests)).

### Local development — `.env` file

Create a `.env` file in the `cypress/` directory (it is git-ignored):

```env
idir_username=your_idir_username
idir_password=your_idir_password
bceid_username=your_bceid_username
bceid_password=your_bceid_password
```

### GitHub Actions workflow

In CI, the same variables must be available as **repository secrets**. Below is a minimal example job:

```yaml
jobs:
  cypress:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Run Cypress tests
        working-directory: cypress
        env:
          idir_username: ${{ secrets.IDIR_USERNAME }}
          idir_password: ${{ secrets.IDIR_PASSWORD }}
          bceid_username: ${{ secrets.BCEID_USERNAME }}
          bceid_password: ${{ secrets.BCEID_PASSWORD }}
        run: |
          npm ci
          npx cypress run --config "baseUrl=${{ vars.BASE_URL }}"
```

> [!TIP]
> Store credentials in **GitHub Secrets** (Settings → Secrets and variables → Actions) and the base URL in **GitHub Variables** so it can be changed without a code commit.

## Creating a feature file

Create a new file with the `.feature` extension inside [cypress/e2e](../cypress/e2e). The developer will implement one `.ts` file for each `.feature` file, using the same name. For example, `user_registration.feature` will have a corresponding `user_registration.ts` file.

The `.ts` file is only required if the `.feature` file has any instruction that is too specific to be implemented as a shared step definition.

> [!NOTE]
> Avoid using names with spaces or special characters. Replace spaces with `_` and special characters with their non-special character counterpart.

```gherkin
Feature: User Registration
  As a new user
  I want to register on the website
  So that I can access exclusive content
```

For the basics of writing features and scenarios, see [Writing Test Scenarios](writing-test-scenarios.md).

## Writing step definitions

Step definitions are the TypeScript implementation of Gherkin steps. They define the actions to be taken for each step:

```typescript
Given('I am on the registration page', () => {
  cy.visit('/register');
});
```

Shared step definitions live in `cypress/support/step_definitions/` and are organized by concern:

| File | Responsibility |
| --- | --- |
| `common_steps.ts` | Navigation (`I visit ...`) |
| `text_steps.ts` | Text assertions (`I can read ...`, `I cannot see ...`, `I wait for ...`) |
| `button_steps.ts` | Button clicks (`I click on ...`, `I search`) |
| `input_steps.ts` | Form inputs (`I type ...`, `I clear ...`, `I select ...`) |
| `loginsHooks.ts` | Authentication hooks (`@loginAsIDIR`, `@loginAsBCeID`) |

When adding a new shared step, place it in the most appropriate file above. Feature-specific steps should go in the `.ts` file next to the corresponding `.feature` file inside `cypress/e2e/`.

## Running the tests

### With the Cypress UI (interactive)

```bash
# Against a custom URL
npm run cy:open -- --config baseUrl=<ADDRESS OF THE APPLICATION>

# Against localhost:3000
npm run cy:open:local
```

### Headless (CI-friendly)

```bash
# Against a custom URL
npm run cy:run -- --config baseUrl=<ADDRESS OF THE APPLICATION>

# Against localhost (127.0.0.1:3000)
npm run cy:run:local
```

You can target either the deployed application or a local environment. Ideally the results should be the same in both cases.

## Test results and artifacts

After execution, Cypress generates artifacts as proof of the run:

- **Screenshots** — captured automatically on failure.
- **Videos** — recorded for each spec file.
- **JUnit XML report** — generated by the headless run (`result.xml`).

These are useful for debugging failures and validating scenarios with the rest of the team.

> [!NOTE]
> When a feature file has a step without a corresponding step definition, the test will fail. **Don't panic** — this is expected when adding new instructions. A developer will be notified to implement the missing step.

## See also

- [Writing Test Scenarios](Writing-Cypress-Test-Scenarios) — guide for non-technical users.
- [Step Reference](Cypress-Step-Reference) — full list of available step instructions.
- [UX/UI Guide](Cypress-UX-UI-Guide-For-Developers) — best practices for writing user-friendly scenarios and collaborating with developers.
