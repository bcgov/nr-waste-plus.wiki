# DateTag

The `DateTag` component displays a user friendly date. Useful for displaying formatted dates. If the date is null or empty, it will display the provided value, as-is. It is expected that the provided date is an ISO formatted date.

## Props

| Name     | Type     | Required | Default                        | Description                                                                                 |
|----------|----------|----------|--------------------------------|---------------------------------------------------------------------------------------------|
| `date`  | `string` | ✅       | —                              | An ISO formatted date string to be formatted                                               |
| `format` | `string` | ❌       | `"MMMM dd, yyyy 'at' HH:mm"` | Luxon date format string (see [Luxon tokens](https://moment.github.io/luxon/#/formatting)) |

## Usage

### Default format
```tsx
import DateTag from '@/components/core/Tags/DateTag';

<DateTag date="2025-10-12T14:30:00" />
// Output: "October 12, 2025 at 14:30"
```

### Custom formats
```tsx
// Date only
<DateTag date="2025-10-12" format="MMMM dd, yyyy" />
// Output: "October 12, 2025"

// Time only
<DateTag date="2025-10-12T14:30:00" format="HH:mm" />
// Output: "14:30"

// Simplified with time
<DateTag date="2025-10-12T14:30:00" format="MMM dd, yyyy HH:mm" />
// Output: "Oct 12, 2025 14:30"
```
