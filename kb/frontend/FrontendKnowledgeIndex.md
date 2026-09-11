# Frontend Knowledge Base

Human-facing index for frontend troubleshooting and test fixes.

## Fix Guides

| Document | Description |
| --- | --- |
| [Act Warnings](testing-library-act-warnings) | React act(...) warnings from async state updates in tests. Wrapping renders in `act()` for Transitioner, Carbon components, and AuthProvider. |
| [Async Test Isolation](testing-library-async-test-isolation) | Multiple elements found due to unawaited async render helper leaking DOM between Vitest tests. |
| [Carbon ComboBox](testing-library-carbon-combobox) | How to properly interact with IBM Carbon's ComboBox in Vitest plus Testing Library. `CustomEvent` dispatch works only on the input node; prefer real `userEvent`. |
| [No Node Access](testing-library-no-node-access) | Replace DOM traversal like `.closest('form')` and `document.querySelector()` with semantic queries. Covers `getByTestId` gotchas with Carbon wrappers. |
| [Prefer User Event](testing-library-prefer-user-event) | Replace `fireEvent` with `@testing-library/user-event` for realistic browser event sequences. |

## Testing Library Lint Fixes

* [testing-library/prefer-user-event](testing-library-prefer-user-event) — Replace `fireEvent` with `@testing-library/user-event`
* [testing-library/no-node-access](testing-library-no-node-access) — Replace DOM traversal with semantic queries
* [testing-library/act-warnings](testing-library-act-warnings) — Wrap async state updates from test router, Carbon, and AuthProvider in `act()`

