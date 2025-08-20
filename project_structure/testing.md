# 🧪 Testing Strategy

Testing is a core part of our development workflow. This guide outlines how we test our application, the tools we use, and the structure we follow for different test types.

## 📦 Dependencies

We rely on the following testing tools to cover unit, integration, and end-to-end needs:

- `vitest`: Test runner with Vite integration
- `vitest-browser-react`: Enables browser-based testing with Vitest for React
- `@testing-library/react`: Utilities for testing React components by simulating user interactions
- `@testing-library/user-event`: Simulates complex user events
- `@vitest/browser`: Browser environment support for Vitest
- `@vitest/coverage-v8`: Coverage reporting powered by V8
- `playwright`: End-to-end testing framework
- `happy-dom`: Lightweight DOM implementation for testing in non-browser environments

All dependencies can be installed with the following command:

```bash
npm install --save-dev vitest vitest-browser-react @testing-library/react @testing-library/user-event @vitest/browser @vitest/coverage-v8 playwright happy-dom
```

## 🧩 Test Structure

We currently divide tests into two categories:

### 🔹 Unit Tests

Unit tests validate the correctness of individual components or utility functions in isolation.

- **File Naming Convention**:  
  Test files follow the pattern:  
  `<component>.unit.test.<ext>`  
  Example: `index.unit.test.tsx`
- **Location**:  
  Unit tests reside **next to their corresponding source files** within the same folder. This co-location helps maintain clarity and improves discoverability during development.

### 🔸 Browser Component Tests

Browser tests provide deeper validation of how components behave and render in a real browser-like environment.

- **File Naming Convention**:  
  `<component>.browser.test.<ext>`  
  Example: `index.browser.test.tsx`
- **Location**:  
  Like unit tests, these are placed within the component folder.
- **Purpose**:  
  These tests aim to simulate more realistic conditions, using browser APIs and styles closer to production. This leads to a more integrated and accurate rendering of the component.
- **Behind the Scenes**:  
  These tests primarily leverage Playwright under the hood, enabling richer interactions and browser-driven assertions.

## ⚙️ Test Configuration (`vite.config.ts`)

We use **Vitest**’s configuration capabilities within `vite.config.ts` to orchestrate our testing environment. The configuration supports different test types, enforces coverage standards, and wires up browser support via Playwright.

### 🧪 General Test Settings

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

### 📊 Coverage Configuration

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

### 🧩 Project-Based Test Groups

We segment test execution into two projects: **Node Unit Tests** and **Browser Component Tests**. This enables parallel strategies for isolated logic and full component rendering.

#### 📦 Node (Unit Tests)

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
      environment: 'happy-dom',
      include: ['src/**/*.unit.test.{ts,tsx}'],
    },
  },
```

- **Environment**: Uses `happy-dom` for fast, lightweight DOM simulation.
- **Setup Files**: Initializes the test environment and custom matchers.
- **Inclusion Filter**: Targets `.unit.test.tsx/ts` files for execution.

#### 🌐 Browser (Component Tests)

```ts
  {
    name: 'browser',
    extends: true,
    test: {
      setupFiles: [
        './src/config/tests/setup-browser.ts',
        './src/config/tests/custom-matchers.ts'
      ],
      browser: {
        enabled: true,
        provider: 'playwright',
        instances: [{ browser: 'chromium' }],
      },
      include: ['src/**/*.browser.test.{ts,tsx}'],
    },
  }
]
```

- **Environment**: Powered by Playwright, allowing Chromium-based tests.
- **Purpose**: Simulates realistic component behavior with full browser rendering.
- **Setup Files**: Tailored browser environment and matcher extensions.

## 🔧 Test Setup Files

To ensure consistency and reduce boilerplate across our test suites, each test "project" is configured with dedicated `setupFiles`. These files customize the runtime environment and extend the assertion capabilities before tests are executed.

### 🧱 Environment Setup

The following setup files establish the base test conditions:

- **`setup-env.ts`**:  
  Used in unit tests (`happy-dom`) to simulate browser behaviors not natively present.  
  Key responsibilities include:
  - Cleaning up the DOM after each test to prevent side effects
  - Mocking `matchMedia`, `ResizeObserver`, and several `SVGElement` APIs
  - Neutralizing `scrollIntoView` to prevent unhandled behavior

- **`setup-browser.ts`**:  
  Tailored for component browser tests executed with Playwright.  
  Performs similar cleanup logic, but also:
  - Prepares `matchMedia` mocks for layout-dependent components
  - Stubs out `scrollIntoView` to avoid browser test discrepancies

These setup files help normalize the environment across various browsers, simulators, and edge cases to make tests reliable and predictable.

### 🧪 Custom Matchers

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

## ✅ Running Tests

Run all unit tests with:

```bash
npm run test
```

To execute browser-based tests:

```bash
npm run test:browser
```

To execute unit-based tests:

```bash
npm run test:unit
```

Generate coverage reports via:

```bash
npm run test:coverage
```

For full coverage on the CI platform:

```bash
npm run test:ci
```

## 🛠 Notes

- Unit tests focus on logic and isolated behavior.
- Browser tests validate rendering, layout, and full interaction within a more authentic browser environment.
- Keeping tests co-located with components simplifies maintenance and encourages writing meaningful tests while developing.
