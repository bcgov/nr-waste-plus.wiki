# DateTag

The `DateTag` component displays a user friendly date. Useful for displaying date formatted dates. if the date is null or empty, it will display the provided value, as-is. It is expected that the provided date is an ISO formatted date.

## Props

| Name    | Type     | Required | Description                        |
|---------|----------|----------|------------------------------------|
| `date`  | `string` | ✅       | A date as a string to be formatted |

## Usage

```tsx
import DateTag from '@/components/core/Tags/DateTag';

<DateTag date="2025-10-12" />
```
