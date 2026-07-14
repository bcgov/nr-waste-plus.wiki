---
title: "Fix Guide — Interacting with Carbon ComboBox in Tests"
type: fix-guide
domain: frontend
framework: react
testing: "vitest + @testing-library/react"
component: "@carbon/react ComboBox"
severity: warning
tags: [testing-library, carbon, combobox, react, vitest]
created: 2026-07-14
---

# Fix Guide — Interacting with Carbon ComboBox in Tests

## Problem

Carbon's ComboBox does NOT respond to raw DOM events (`CustomEvent`, `dispatchEvent`). It manages its own internal state via Downshift and only fires its `onChange` React prop when the user interacts through the actual UI (typing, clicking options). Tests that dispatch `CustomEvent('change')` or `FocusEvent('blur')` on the input element will silently fail — the component state never updates.

## Root Cause

Carbon's ComboBox wraps Downshift internally. The `onChange` callback is a React prop, not a DOM event listener. Raw DOM events bypass React's synthetic event system and never reach the ComboBox's internal handlers.

## Fix — Use userEvent for Real Interaction

```tsx
import userEvent from '@testing-library/user-event';

// ✅ Correct — interact like a real user
const user = userEvent.setup();
const comboboxInput = screen.getByRole('combobox', { name: /district/i });
await user.click(comboboxInput);           // Open the dropdown
await user.type(comboboxInput, 'DKM');     // Type to filter
const option = screen.getByText('DKM - Dease Lake');  // Carbon formats as "code - description"
await user.click(option);                  // Select the option

// ❌ Wrong — raw DOM events are ignored by Carbon
const combobox = document.querySelector('#create-ru-district');
const event = new CustomEvent('change', {
  detail: { selectedItem: { code: 'DKM', description: 'Dease Lake' } },
  bubbles: true,
  cancelable: true,
});
combobox.dispatchEvent(event);  // Nothing happens
```

## Key Details

1. **Option text format**: Carbon's `itemToString` formats options as `{code} - {description}` (e.g., `DKM - Dease Lake`), NOT just the description. Use the full format in `screen.getByText()`.

2. **Query by role**: Use `screen.getByRole('combobox', { name: /label text/i })` to find the input. The `name` matches the associated `<label>` or `aria-label`.

3. **Dropdown opens on focus/click**: Carbon's ComboBox opens the dropdown menu when the input receives focus or is clicked. `user.click()` handles this automatically.

4. **waitFor vs findBy**: After selecting an option, use `screen.findByTestId()` (async) instead of `waitFor(() => screen.queryByTestId())` to wait for conditional rendering.

## When to Mock Carbon Instead

If the test doesn't need to verify ComboBox behavior itself, mock `@carbon/react` with a simple `<select>` element (like `index.unit.test.tsx` does). This is simpler and faster:

```tsx
vi.mock('@carbon/react', () => ({
  ComboBox: ({ id, titleText, items, selectedItem, onChange }) => (
    <select
      id={id}
      aria-label={titleText}
      value={selectedItem?.code ?? ''}
      onChange={(e) => {
        const item = items.find((i) => i.code === e.target.value);
        onChange?.({ selectedItem: item ?? null });
      }}
    >
      <option value="">Select</option>
      {items.map((item) => (
        <option key={item.code} value={item.code}>{item.description}</option>
      ))}
    </select>
  ),
  // ... other Carbon components
}));
```

## Trade-offs

**Real Carbon interaction (userEvent)**:
- Pros: Tests actual component behavior, catches integration issues
- Cons: Slower, more complex setup, tied to Carbon's internal rendering

**Mocked ComboBox**:
- Pros: Fast, simple, deterministic
- Cons: Doesn't test Carbon integration, mock can drift from real behavior
