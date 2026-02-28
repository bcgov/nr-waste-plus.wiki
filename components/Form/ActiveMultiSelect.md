# ActiveMultiSelect

The `ActiveMultiSelect` component is a custom multi-select input based on Carbon's `FilterableMultiSelect`. It supports a skeleton loading state, dynamic placeholder logic, and all props from the base component, making it ideal for asynchronous or filterable selection scenarios.

## Key Features

- **Type Safety:** Only accepts items with a `code` or `value` string property (or both). This ensures consistent value extraction for display and selection.
- **Dynamic Placeholder:** When items are selected, the placeholder displays a comma-separated list of their `code` or `value` properties. If no items are selected, the original placeholder is shown.
- **External Control:** The placeholder and selection state always reflect the latest `selectedItems` and `placeholder` props, even if changed externally by the parent.
- **Visual Feedback:** When items are selected, the placeholder color is updated (via SASS) to match the primary text color, making it look like real text instead of a faded placeholder.
- **Focus Management:** Fixes Carbon's persistent focus styling by removing outlines when the component should not have focus.
- **Skeleton State:** Supports a skeleton loader for loading scenarios.

## Props

Inherits all props from Carbon's `FilterableMultiSelect`, with the following additions and constraints:

| Name           | Type                                   | Required | Description                                                                                 |
|----------------|----------------------------------------|----------|---------------------------------------------------------------------------------------------|
| `showSkeleton` | `boolean`                              | ❌       | If true, displays a skeleton loader instead of the multi-select.                             |
| `items`        | `Array<{ code: string } \| { value: string }>` | ✅       | Items must have a `code` or `value` property (or both).                                      |

## Usage

```tsx
import ActiveMultiSelect from '@/components/Form/ActiveMultiSelect';

<ActiveMultiSelect
  id="user-roles"
  items={roles} // roles: Array<{ code: string; name: string }>
  itemToString={(item) => item.name}
  showSkeleton={loading}
  onChange={handleChange}
  placeholder="Select roles..."
/>
```

## Placeholder Behavior

- **No selection:** Shows the `placeholder` prop (e.g. "Select roles...").
- **With selection:** Shows a comma-separated list of the selected items' `code` or `value` properties (e.g. `"A, B"`).
- **External changes:** If the parent clears or changes `selectedItems` (including to `[]`, `undefined`, or `null`), the placeholder updates accordingly.

## Styling

- When items are selected, the `.cds--multi-select--selected` class is added by Carbon. The component's SASS overrides the input's `::placeholder` color to use the primary text color, making the placeholder look like real text.
- Focus outlines are suppressed when the component is not focused, for a cleaner UI.

## TypeScript Example

```tsx
type MyItem = { code: string; label: string };

<ActiveMultiSelect<MyItem>
  items={myItems}
  selectedItems={selected}
  onChange={({ selectedItems }) => setSelected(selectedItems)}
  placeholder="Pick items..."
  itemToString={(item) => item.label}
/>
```

## Test Coverage

- The component is tested for all placeholder scenarios, including user selection, external clearing, and edge cases (empty, undefined, or null `selectedItems`).
- Visual and accessibility behaviors are covered by unit tests.
