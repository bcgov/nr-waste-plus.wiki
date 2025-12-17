# YesNoTag

The `YesNoTag` component displays "Yes" or "No" based on the provided value. It intelligently converts various data types (boolean, number, string, null, or undefined) into a simple yes/no representation, making it ideal for displaying boolean-like data in a human-readable format.

## Props

| Name    | Type                                              | Required | Description                                                                                           |
|---------|---------------------------------------------------|----------|-------------------------------------------------------------------------------------------------------|
| `value` | `boolean \| string \| number \| null \| undefined` | ✅       | The value to be evaluated and displayed as "Yes" or "No"                                              |

## Usage

```tsx
import YesNoTag from '@/components/core/Tags/YesNoTag';

<YesNoTag value={true} />          {/* Displays "Yes" */}
<YesNoTag value={false} />         {/* Displays "No" */}
<YesNoTag value={1} />             {/* Displays "Yes" */}
<YesNoTag value={0} />             {/* Displays "No" */}
<YesNoTag value="true" />          {/* Displays "Yes" */}
<YesNoTag value="yes" />           {/* Displays "Yes" */}
<YesNoTag value="false" />         {/* Displays "No" */}
<YesNoTag value={null} />          {/* Displays "No" */}
<YesNoTag value={undefined} />     {/* Displays "No" */}
```

## Behavior

The component converts different value types into a boolean representation following these rules:

### Boolean Values

- **`true`**: Displays "Yes"
- **`false`**: Displays "No"

### Number Values

- **Positive numbers (> 0)**: Displays "Yes"
- **Zero (0)**: Displays "No"
- **Negative numbers (< 0)**: Displays "No"

### String Values

The component recognizes the following truthy strings (case-insensitive, with whitespace trimmed):

- **`"true"`, `"t"`, `"y"`, `"yes"`**: Displays "Yes"
- **All other strings**: Displays "No"

Examples:

- `"TRUE"`, `"True"`, `"  true  "` → "Yes"
- `"false"`, `"no"`, `"n"`, `"f"`, `""` → "No"
- Any other string like `"random"` → "No"

### Null and Undefined

- **`null`**: Displays "No"
- **`undefined`**: Displays "No"

## Note

This component is designed for displaying data only and does not include any interactive elements or special styling. It simply returns a `<span>` element containing either "Yes" or "No" based on the evaluated value.
