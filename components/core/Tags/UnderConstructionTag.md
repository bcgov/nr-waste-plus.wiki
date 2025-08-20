# UnderConstructionTag

The `UnderConstructionTag` component displays a tag with a tooltip to indicate that a page or feature is still in development. Useful for marking experimental or incomplete areas in your application.

## Props

| Name    | Type                   | Required | Description                                                      |
|---------|------------------------|----------|------------------------------------------------------------------|
| `type`  | `'page' | 'feature'`     | ❌       | Indicates if the tag applies to a page or a feature (default: 'feature') |

## Usage

```tsx
import UnderConstructionTag from '@/components/core/Tags/UnderConstructionTag';

<UnderConstructionTag />
<UnderConstructionTag type="page" />
```
