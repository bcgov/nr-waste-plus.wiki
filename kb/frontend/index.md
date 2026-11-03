# Frontend

- [Frontendknowledgeindex](/kb/frontend/FrontendKnowledgeIndex.md) - Human-facing index for frontend troubleshooting and test fixes.
- [Carbon React Grid and Subgrid Layouts](/kb/frontend/carbon-react-grid-subgrid-layout.md) - Responsive Carbon spans, scoped generated-grid styling, field grouping, and browser geometry checks.
- [Testing Library Async Test Isolation](/kb/frontend/testing-library-async-test-isolation.md) - Fix for multiple elements found due to unawaited async render helper leaking DOM between Vitest tests.
- [Testing Library Act Warnings](/kb/frontend/testing-library-act-warnings.md) - `act(...)` warnings print to stderr during `vitest` runs:
- [Testing Library Carbon Combobox](/kb/frontend/testing-library-carbon-combobox.md)
- [Testing Library No Node Access](/kb/frontend/testing-library-no-node-access.md)
- [Testing Library Prefer User Event](/kb/frontend/testing-library-prefer-user-event.md)
- [Test Patterns — Formula Create Screen](/kb/frontend/testing-library-formula-create-patterns.md) - Test patterns for Carbon RadioButtonGroup mocking, TanStack Form setFieldValue, Carbon Button submit, multiple test IDs, and FormulaInput mocking.
- [Test Patterns — Block Creation Wizard](/kb/frontend/testing-library-block-wizard-patterns.md) - Wizard and create-service test patterns.

- [TanStack Form Subscription](/kb/frontend/tanstack-form-subscription.md) - `useForm` does not re-render the owning component; subscribe with a narrow `useSelector(form.store, ...)` to read form values reactively.

- [Frontend Verification and Tooling](/kb/frontend/frontend-verification-tooling-gotchas.md) - Tooling traps: Vitest skips typechecking (run both tsc configs), zsh breaks unquoted ESLint file lists, stale Playwright dev servers fail e2e at login, and Lombok LSP noise.
