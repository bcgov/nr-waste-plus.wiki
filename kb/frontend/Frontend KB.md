# Frontend Knowledge Base

Fix guides for common frontend lint warnings and Testing Library issues.

## Testing Library Lint Fixes

- [testing-library/prefer-user-event](testing-library-prefer-user-event) — Replace `fireEvent` with `@testing-library/user-event`
- [testing-library/no-node-access](testing-library-no-node-access) — Replace DOM traversal with semantic queries. Covers the Carbon ComboBox `getByTestId` gotcha that breaks synthetic `CustomEvent` dispatch.
- [testing-library/act-warnings](testing-library-act-warnings) — Wrap async state updates from the test router (`Transitioner`), Carbon components, and `AuthProvider` in `act()` to silence React `act(...)` warnings.

## Component Interaction Guides

- [testing-library/carbon-combobox](testing-library-carbon-combobox) — How to properly interact with IBM Carbon's ComboBox in Vitest plus @testing-library/react tests. `CustomEvent` dispatch works only on the input node; switch to real `userEvent` when refactoring to `getByTestId`.
