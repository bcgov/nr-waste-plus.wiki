# RedirectLinkTag

The `RedirectLinkTag` component displays a clickable link that redirects to a specified URL. By default, the link opens in a new tab with proper security attributes (`noopener noreferrer`). The component wraps the text in an `EmptyValueTag` for consistent styling.

## Props

| Name      | Type      | Required | Description                                                            |
|-----------|-----------|----------|------------------------------------------------------------------------|
| `text`    | `string`  | ✅       | The text to display for the link                                       |
| `url`     | `string`  | ✅       | The URL to redirect to when the link is clicked                        |
| `sameTab` | `boolean` | ❌       | If true, opens the link in the same tab. Default is false (new tab)   |

## Usage

```tsx
import RedirectLinkTag from '@/components/waste/RedirectLinkTag';

// Opens in new tab (default)
<RedirectLinkTag text="View Details" url="https://example.com" />

// Opens in same tab
<RedirectLinkTag text="Go to Page" url="/local-page" sameTab />

// External link with custom text
<RedirectLinkTag text="Visit Website" url="https://external-site.com" />
```

## Behavior

- **Default (new tab)**: Opens links in a new tab with `target="_blank"` and includes `rel="noopener noreferrer"` for security
- **Same tab**: When `sameTab={true}`, opens the link in the current tab with `target="_self"` and no `rel` attribute
- The text is rendered using the `EmptyValueTag` component for consistent styling with other tags in the application
