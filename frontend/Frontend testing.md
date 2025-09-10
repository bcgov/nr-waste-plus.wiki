# Testing Strategy

Testing is a core part of our development workflow. This guide outlines how we test our application, the tools we use, and the structure we follow for different test types.

## Dependencies

We rely on the following testing tools to cover unit, integration, and end-to-end needs:

- `vitest`: Test runner with Vite integration
- `vitest-browser-react`: Enables browser-based testing with Vitest for React
- `@testing-library/react`: Utilities for testing React components by simulating user interactions
- `@testing-library/user-event`: Simulates complex user events
- `@vitest/browser`: Browser environment support for Vitest
- `@vitest/coverage-v8`: Coverage reporting powered by V8
- `playwright`: End-to-end testing framework
- `jsdom`: Lightweight DOM implementation for testing in non-browser environments
- `@axe-core/playwright`: Integrates the Axe accessibility engine with Playwright, enabling automated a11y audits directly in browser contexts.
- `axe-playwright`: Provides a wrapper around Axe and Playwright to simplify accessibility checks and reporting. It supports detailed HTML reports and WCAG compliance targeting.
- `@playwright/test`: Playwright’s official test runner, used to define and execute accessibility tests. It enables browser automation and integrates with Axe for a11y validation.

All dependencies can be installed with the following command:

```bash
npm install --save-dev vitest vitest-browser-react @testing-library/react @testing-library/user-event @vitest/browser @vitest/coverage-v8 playwright jsdom @playwright/test axe-playwright @axe-core/playwright
```

## Test Structure

We have a couple of test categories, and each one relies in a particular combination of dependencies. Below is a description of each one.

### Unit Tests

Unit tests validate the correctness of individual components or utility functions in isolation. It relies on vitest and react testing library for most of the test and assertion.

- **File Naming Convention**:  
  Test files follow the pattern:  `<component>.unit.test.<ext>`  
  Example: `index.unit.test.tsx`
- **Location**:  
  Unit tests reside **next to their corresponding source files** within the same folder. This co-location helps maintain clarity and improves discoverability during development.

#### Test Configuration (`vite.config.ts`)

We use **Vitest**’s configuration capabilities within `vite.config.ts` to orchestrate our testing environment. The configuration supports different test types, enforces coverage standards, and wires up browser support via Playwright.

#### General Test Settings

```ts
test: {
  env: loadEnv(mode, process.cwd(), ''),
  globals: true,
  exclude: [...configDefaults.exclude, 'dist/**', 'build/**'],
  ...
}
```

- **env**: Loads environment variables based on the current mode.
- **globals**: Enables global variables in test files, simplifying setup.
- **exclude**: Prevents irrelevant files and folders (e.g., build output) from being included in test scans.

#### Coverage Configuration

```ts
coverage: {
  provider: 'v8',
  reporter: ['lcov', 'cobertura', 'html', 'json', 'text'],
  reportsDirectory: './coverage',
  all: true,
  exclude: [...],
  include: ['src/**/*.ts', 'src/**/*.tsx'],
  lines: 80,
  functions: 80,
  branches: 80,
  statements: 80,
}
```

- Uses **V8** for instrumentation.
- Reports are generated in multiple formats (`lcov`, `html`, etc.).
- Enforces 80% coverage across all dimensions.
- Filters out non-source artifacts like style sheets and type definitions.

#### Project-Based Test Groups

We segment test execution into projects, and currently we have just **Node Unit Tests**. This enables parallel strategies for isolated logic and full component rendering, and allow us to segment things in the future if we need to.

#### Node (Unit Tests)

```ts
projects: [
  {
    name: 'node',
    extends: true,
    test: {
      setupFiles: [
        './src/config/tests/setup-env.ts',
        './src/config/tests/custom-matchers.ts'
      ],
      environment: 'jsdom',
      include: ['src/**/*.unit.test.{ts,tsx}'],
    },
  },
```

- **Environment**: Uses `jsdom` for lightweight DOM simulation.
- **Setup Files**: Initializes the test environment and custom matchers.
- **Inclusion Filter**: Targets `.unit.test.tsx/ts` files for execution.

#### Test Setup Files

To ensure consistency and reduce boilerplate across our test suites, each test "project" is configured with dedicated `setupFiles`. These files customize the runtime environment and extend the assertion capabilities before tests are executed.

### 🧱 Environment Setup

The following setup files establish the base test conditions:

- **`setup-env.ts`**:  
  Used in unit tests (`happy-dom`) to simulate browser behaviors not natively present.  
  Key responsibilities include:
  - Cleaning up the DOM after each test to prevent side effects
  - Mocking `matchMedia`, `ResizeObserver`, and several `SVGElement` APIs
  - Neutralizing `scrollIntoView` to prevent unhandled behavior

These setup files help normalize the environment across various browsers, simulators, and edge cases to make tests reliable and predictable.

#### Custom Matchers

- **`custom-matchers.ts`**:  
  Globally extends Vitest’s `expect` object with reusable matchers. Here's the perfect place to add custom matchers and reduce boilerplate and repetition when testing. One example is:

  ```ts
  toContainText(received: HTMLElement, expected: string)
  ```

  This matcher simplifies assertions like:

  ```ts
  expect(element).toContainText('Submit')
  ```

  Instead of checking `textContent` manually, it offers a clear, expressive syntax—improving readability and reducing test friction.

### Accessibility Tests

**Accessibility testing** ensures that web applications are usable by people with disabilities, including those who rely on assistive technologies like screen readers, keyboard navigation, and voice control.

- **File Naming Convention**:  
  Test files follow the pattern:  `<component>.a11y.test.<ext>`  
  Example: `index.a11y.test.tsx`
- **Location**:  
  Acessibility tests reside **next to their corresponding source files** within the same folder. This co-location helps maintain clarity and improves discoverability during development.

#### Why It Matters

- **Legal compliance**: Many regions require digital accessibility by law (e.g., [WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/), ADA).
- **Inclusive design**: Improves usability for all users, not just those with disabilities.
- **SEO & performance**: Accessible sites often have better structure and semantics, which benefits search engines and load times.

#### What Is Tested

- Semantic HTML structure
- ARIA roles and attributes
- Color contrast and visual cues
- Keyboard navigation and focus management
- Compatibility with screen readers

The tests in this PR specifically target **WCAG 2.0 A and AA standards**, using [axe-core](https://github.com/dequelabs/axe-core) via the `axe-playwright` integration.

#### Configuration

Some of the key configuration files required for the a11y tests are as follows:

| File | Purpose |
|------|--------|
| `playwright.config.ts` | Defines test projects, match patterns, and reporters |
| `tsconfig.app.json` | Ensures TypeScript compatibility for test files |

This particular test relies on playwright, as it requires the application to be up and running in order to validate the final resulf of the code. Accessibility tags are usualy declared in different manners by the used components and can end up generating other tags and properties that can only be validated when acessing the final code content.

#### General A11Y Test Settings

Inside `playwright.config.ts`, the following configurations define the a11y test behavior:

##### A11y Project Definition

```ts
const a11yProject = {
  name: 'a11y-chromium',
  use: {
    ...commonSettings,
    device: devices['Desktop Chrome'],
    storageState: './src/config/tests/user.chromium.json',
  },
  testMatch: '**/*.a11y.test.{ts,tsx}',
}
```

##### Global Setup & Teardown

```ts
globalSetup: './src/config/tests/browser.setup.ts',
globalTeardown: './src/config/tests/browser.teardown.ts',
```

These ensure the browser is prepped with Axe injected and local storage configured before tests run.

##### Reporters

```ts
reporter: [
  ['list'],
  ['html', { outputFolder: 'test-results/report', open: 'never' }],
  ['junit', { outputFile: 'test-results/junit/report.xml' }],
]
```

This enables human-readable HTML reports and CI-compatible JUnit XML output.

#### Reports

While most tests usualy generates coverage reports and such, a a11y test usually generate reports, that are used to improve acessibility support to the application. If a particular a11y rule is not being followed, it will generate an error during test execution, along with a report pointing out to the problem, but contrary to other tests, this will not end up with a line coverage number that tells you how close you are from achieving a fully accessible application.

#### How We Validate Coverage Without Metrics

While traditional coverage tools aren't used for a11y, confidence comes from:

- **Explicit test files**: e.g., `index.a11y.test.tsx` targets specific pages/components.
- **Detailed Axe configuration**:

  ```ts
  axeOptions: {
    runOnly: ['wcag2a', 'wcag2aa']
  }
  ```

- **Verbose output**:

  ```ts
  detailedReport: true,
  detailedReportOptions: { html: true },
  verbose: true
  ```

#### Reading Reports

- **HTML Report**: Located at `test-results/report/index.html`
- **JUnit XML**: For CI integration, found at `test-results/junit/report.xml`
- **GitHub Actions Artifacts**: Uploaded via `upload-artifact` steps in `.github/workflows/reusable-tests-fe-extra.yml`

#### Setup Files

`browser.setup.ts`

- Launches browser and injects Axe
- Navigates to base URL and sets local storage
- Saves storage state to `user.chromium.json`, `user.firefox.json`, etc.
- Used for authentication and client pre-selection

`a11y.helper.ts`

- Wraps `checkA11y` from `axe-playwright` with custom options
- Provides reusable `runA11yAudit(page, selector?)` function

`auth.setup.ts`

- Previously handled login flow and storage state
- Now merged into broader browser setup

`browser.teardown.ts`

- Placeholder for cleanup logic post-tests (currently empty)

## Running Tests

Run all unit tests with:

```bash
npm run test
```

Generate coverage reports via:

```bash
npm run test:coverage
```

For full coverage on the CI platform:

```bash
npm run test:ci
```

## Notes

- Unit tests focus on logic and isolated behavior.
- Keeping tests co-located with components simplifies maintenance and encourages writing meaningful tests while developing.

## 🔗 External References

- [WCAG Guidelines](https://www.w3.org/WAI/standards-guidelines/wcag/)
- [Axe-Core GitHub](https://github.com/dequelabs/axe-core)
- [Playwright Docs](https://playwright.dev/)
- [axe-playwright Integration](https://github.com/abhinaba-ghosh/axe-playwright)