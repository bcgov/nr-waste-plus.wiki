# CodeDescriptionTag

The `CodeDescriptionTag` component displays a simple formatted code and description pair. Useful for displaying CodeDescriptionDto data formats in a consistent way throughout the application.

## Props

| Name    | Type                                  | Required | Description                                                     |
|---------|---------------------------------------|----------|-----------------------------------------------------------------|
| `value` | `{code: string, description: string}` | ✅       | A CodeDescriptionDto containing the information to be displayed |

## Usage

```tsx
import CodeDescriptionTag from '@/components/waste/CodeDescriptionTag';

<CodeDescriptionTag value={{ code: 'A', description: 'Alpha' }} />
<CodeDescriptionTag value={client} />
<CodeDescriptionTag value={status} />
```

## Output

The component renders the code and description in the format: `{code} - {description}`

Example: `A - Alpha`
