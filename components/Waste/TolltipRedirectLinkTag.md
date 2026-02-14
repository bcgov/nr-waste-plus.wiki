# TolltipRedirectLinkTag

The `TolltipRedirectLinkTag` component wraps a `RedirectLinkTag` in a Carbon Design System `DefinitionTooltip` to provide contextual information via a tooltip. The tooltip displays on hover and provides additional details about the link without cluttering the UI.

## Props

| Name      | Type      | Required | Description                                                            |
|-----------|-----------|----------|------------------------------------------------------------------------|
| `tooltip` | `string`  | ✅       | The tooltip text to display on hover                                   |
| `text`    | `string`  | ✅       | The text to display for the link                                       |
| `url`     | `string`  | ✅       | The URL to redirect to when the link is clicked                        |
| `sameTab` | `boolean` | ❌       | If true, opens the link in the same tab. Default is false (new tab)   |

## Usage

```tsx
import TolltipRedirectLinkTag from '@/components/waste/TolltipRedirectLinkTag';

// Basic tooltip with new tab link (default)
<TolltipRedirectLinkTag 
  text="Documentation" 
  url="https://docs.example.com"
  tooltip="Click to view the full documentation"
/>

// Opens in same tab
<TolltipRedirectLinkTag 
  text="Internal Guide" 
  url="/guides/internal"
  tooltip="Comprehensive guide for internal processes"
  sameTab
/>

// With longer tooltip text
<TolltipRedirectLinkTag 
  text="API Reference" 
  url="https://api.example.com/docs"
  tooltip="Complete API documentation including endpoints, authentication, and examples"
/>
```

## Behavior

- **Tooltip display**: Shows the tooltip text on hover using Carbon's `DefinitionTooltip` component with top alignment
- **Hover activation**: The tooltip opens automatically on hover via the `openOnHover` prop
- **Link rendering**: Delegates all link behavior to the `RedirectLinkTag` component
- **Accessibility**: Uses semantic Carbon components for proper ARIA attributes and keyboard navigation

## Technical Details

- Wraps `RedirectLinkTag` in a Carbon Design System `DefinitionTooltip` component
- Tooltip is positioned at the `top` with automatic hover activation
- All link functionality (target, rel attributes, etc.) is inherited from the underlying `RedirectLinkTag` component
- Provides a clean separation of concerns: tooltip wrapper handles tooltip behavior while `RedirectLinkTag` handles link behavior
