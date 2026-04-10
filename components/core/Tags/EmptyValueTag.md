# EmptyValueTag

`EmptyValueTag` is a minimal display helper for string values that may be empty. It renders the provided value when it is truthy; otherwise it renders a dash (`-`) placeholder.

This component is commonly used in tables and detail views to avoid blank cells for missing values.

## Props

| Name    | Type     | Required | Description                                                           |
| ------- | -------- | -------- | --------------------------------------------------------------------- |
| `value` | `string` | Yes      | Value to display when present. Falsy values render the fallback dash. |

## Behavior

The component logic is intentionally simple:

- if `value` is truthy, render `<span>{value}</span>`
- if `value` is falsy, render `<span data-testid="empty-value">-</span>`

In practice, this means:

- non-empty strings render as-is
- empty strings render `-`
- runtime `undefined` values also render `-` (covered by unit tests)

## Usage

```tsx
import EmptyValueTag from "@/components/core/Tags/EmptyValueTag";

<EmptyValueTag value="Permit 123" />;
<EmptyValueTag value="" />;
```

## Testing Notes

Unit tests currently verify:

- rendering a normal string value
- rendering `-` for an empty string
- rendering `-` for runtime `undefined`

The fallback element includes `data-testid="empty-value"` for stable assertions.

## When To Use

- table cells where empty strings are common
- summary cards that should show a consistent placeholder for missing data
- read-only views that must avoid blank visual gaps
