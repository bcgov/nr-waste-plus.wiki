# Frontend Knowledge Base

Reusable fix guides for common frontend lint warnings and Testing Library issues.

## Testing Library Lint Fixes

- [testing-library/prefer-user-event](/kb/frontend/testing-library-prefer-user-event.md) — Replace `fireEvent` with `@testing-library/user-event` for accurate user-interaction simulation.
- [testing-library/no-node-access](/kb/frontend/testing-library-no-node-access.md) — Replace DOM traversal (`.closest()`) with semantic queries (`getByRole`, `getByTestId`). Covers the Carbon ComboBox `getByTestId` gotcha that breaks synthetic `CustomEvent` dispatch.
- [testing-library/act-warnings](/kb/frontend/testing-library-act-warnings.md) — Wrap async state updates from the test router (`Transitioner`), Carbon components, and `AuthProvider` in `act()` to silence React `act(...)` warnings.

## Component Interaction Guides

- [testing-library/carbon-combobox](/kb/frontend/testing-library-carbon-combobox.md) — How to properly interact with IBM Carbon's ComboBox in Vitest + @testing-library/react tests. `CustomEvent` dispatch works only on the input node; switch to real `userEvent` when refactoring to `getByTestId`.
