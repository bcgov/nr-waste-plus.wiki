# EmptyValueTag

The `EmptyValueTag` component is a simple component that you use to wrap values that can possible be empty, null or undefined. It is useful for tables and other places where you want to display something else, instead of null or udefined. The default value for when the value is not present is a `-`.

## Props

| Name    | Type     | Required | Description                               |
|---------|----------|----------|-------------------------------------------|
| `value` | `string` | ✅       | A possible null, undefined or empty value |

## Usage

```tsx
import EmptyValueTag from '@/components/core/Tags/EmptyValueTag';

<EmptyValueTag value="" />
<EmptyValueTag type={myPossibleNullOrUndefinedVariable} />
```
