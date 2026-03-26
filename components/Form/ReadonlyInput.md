# 📋 ReadonlyInput Component

## Overview

`ReadonlyInput` is a reusable component for displaying labeled, read-only content in a card-like container. It leverages semantic HTML (`<dl>`, `<dt>`, `<dd>`) for proper accessibility, supports optional skeleton loading states, tooltips, and number-specific styling. This component is ideal for displaying form values, entity details, and any scenario where you need to present read-only information in a consistent, accessible manner.

## Props

| Name            | Type                | Required | Description                                                                      |
|-----------------|---------------------|----------|----------------------------------------------------------------------------------|
| `label`         | `string`            | ✅       | The label displayed above the content                                            |
| `displayLabel`  | `boolean`           | ❌       | Whether to display the label                                                     |
| `labelClassName`| `string`            | ❌       | Additional CSS class name to be applied to the label                             |
| `children`      | `React.ReactNode`   | ❌       | The content to display inside the card. Falls back to `--` if not provided       |
| `showSkeleton`  | `boolean`           | ❌       | If true, displays a skeleton loader instead of content (default: `false`)        |
| `id`            | `string`            | ❌       | HTML id attribute for the component's root element                               |
| `tooltipText`   | `string`            | ❌       | Text to display in a tooltip on hover over the content                           |
| `isNumber`      | `boolean`           | ❌       | If true, applies number-specific styling (monospace font) to the content         |

## 🧪 Usage Examples

### Basic Usage

```tsx
import ReadonlyInput from '@/components/Form/ReadonlyInput';

<ReadonlyInput label="Email Address">
  user@example.com
</ReadonlyInput>
```

### With Tooltip

```tsx
<ReadonlyInput 
  label="Employee ID" 
  tooltipText="This is the unique identifier assigned by HR"
>
  EMP-12345
</ReadonlyInput>
```

### With Number Styling

```tsx
<ReadonlyInput 
  label="Phone Number" 
  isNumber={true}
>
  (555) 123-4567
</ReadonlyInput>
```

### With Skeleton Loading State

```tsx
const [loading, setLoading] = React.useState(true);

<ReadonlyInput 
  label="User Name" 
  showSkeleton={loading}
>
  John Doe
</ReadonlyInput>
```

### Complete Example

```tsx
<ReadonlyInput
  id="user-details-name"
  label="Full Name"
  tooltipText="The user's legal full name"
  isNumber={false}
  showSkeleton={false}
>
  Jane Smith
</ReadonlyInput>
```

## 🔍 Implementation Details

- **Semantic HTML**: Uses `<dl>`, `<dt>`, and `<dd>` elements for proper screen reader support and accessibility.
- **Accessibility**: Labels are associated with values through semantic HTML, enabling assistive technologies to properly interpret the relationship.
- **Skeleton Loading**: When `showSkeleton` is true, renders a Carbon `TextInputSkeleton` for loading states.
- **Tooltip Support**: Wraps content with Carbon's `DefinitionTooltip` when `tooltipText` is provided, displaying helpful information on hover.
- **Smart Content Wrapping**: Non-element content is automatically wrapped in a `<span>` for proper rendering within tooltips.
- **Test IDs**: Automatically generates kebab-case test IDs based on the label for easier testing.
- **Title Attribute**: Sets the HTML `title` attribute for string content (when not in skeleton state) for native browser tooltip support.

## 📦 Utilities

### `toKebabCase(text: string): string`

Converts a text string into kebab-case format (words separated by hyphens, all lowercase).

**Parameters:**
- `text` - The input string to convert

**Returns:** The kebab-case version of the input string

**Examples:**
```typescript
toKebabCase('Hello World')        // => 'hello-world'
toKebabCase('Employee ID')        // => 'employee-id'
toKebabCase('  First Name  ')     // => 'first-name'
toKebabCase('This Is A Test')     // => 'this-is-a-test'
```

**Features:**
- Trims leading and trailing whitespace
- Filters out empty words
- Converts to lowercase
- Joins words with hyphens

## 📝 Constants

### `PLACE_HOLDER`

The default placeholder value displayed when no children are provided to the component.

**Value:** `"--"`

**Usage:**
```typescript
import { PLACE_HOLDER } from '@/components/Form/ReadonlyInput/constants';

// The component automatically uses this when children is undefined
```

## 🎨 Styling

The component applies the following CSS classes:

- `.card-item` - Applied to the root `<dl>` element
- `.card-item-label` - Applied to the `<dt>` element
- `.card-item-content` - Applied to the `<dd>` element (default)
- `.card-item-content-number` - Applied to the `<dd>` element when `isNumber={true}`

For custom styling, refer to `index.scss` in the component directory.

## 🧪 Testing

The component includes comprehensive unit tests covering:
- Content rendering and placeholder behavior
- Skeleton loading states
- CSS class application
- Tooltip functionality
- Test ID generation
- Accessibility features
- Edge cases (empty strings, numbers, booleans)

Run tests with: `npm run test:unit`

## 📚 Related Components

- [AutoCompleteInput](./AutoCompleteInput.md) - For searchable dropdowns
- [ActiveMultiSelect](./ActiveMultiSelect.md) - For multi-select inputs
- [SearchInput](./SearchInput.md) - For search fields
