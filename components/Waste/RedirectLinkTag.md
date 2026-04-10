# RedirectLinkTag

The `RedirectLinkTag` component renders a clickable link that wraps the link text in an `EmptyValueTag` for consistent empty-value handling. By default, links open in a new tab with proper security attributes (`noopener noreferrer`).

## Props

| Name      | Type      | Required | Description                                                     |
| --------- | --------- | -------- | --------------------------------------------------------------- |
| `text`    | `string`  | ✅       | The link text to display (rendered through EmptyValueTag)       |
| `url`     | `string`  | ✅       | The target URL to navigate to when the link is clicked          |
| `sameTab` | `boolean` | ❌       | If true, opens link in the same tab. Default is false (new tab) |

## Usage

```tsx
import RedirectLinkTag from '@/components/waste/RedirectLinkTag';

// Opens in new tab (default secure behavior)
<RedirectLinkTag text="View Details" url="https://example.com" />

// Opens in same tab (local navigation)
<RedirectLinkTag text="Go to Page" url="/local-page" sameTab />

// Handles empty strings through EmptyValueTag
<RedirectLinkTag text="" url="https://example.com" />
```

## Behavior

### New Tab (Default)

When `sameTab` is not provided or `false`:

- Opens link in a new browser tab: `target="_blank"`
- Includes security attributes: `rel="noopener noreferrer"`
- Prevents the opened page from accessing the `window.opener` property
- Prevents referrer information leakage

### Same Tab

When `sameTab={true}`:

- Opens link in the current browser tab: `target="_self"`
- No `rel` attribute is set (not needed for same-tab navigation)

### Empty Value Handling

The link text is wrapped using `EmptyValueTag`, which means:

- Falsy/empty strings render as a dash: `-`
- Non-empty strings render as-is
- The anchor element (`<a>`) is rendered by this component when values exist

## Structure

```tsx
<a
  href={url}
  target={sameTab ? "_self" : "_blank"}
  rel={sameTab ? undefined : "noopener noreferrer"}
>
  <EmptyValueTag value={text} />
</a>
```

## Security Considerations

### Default Security Attributes

The component follows security best practices for external links:

- **`rel="noopener noreferrer"`**: Prevents the opened page from:
  - Accessing the `window.opener` property (targets may break the back button)
  - Receiving the HTTP Referer header from your application
- This is only applied when opening in a new tab (`target="_blank"`)

### Safe for Both Internal and External Links

- **External URLs**: Use default behavior (new tab with security attributes)
- **Internal URLs**: Use `sameTab={true}` for local navigation without security overhead

## Implementation Details

### Component Structure

The component is a functional component that renders an `<a>` element. The actual text display logic is delegated to `EmptyValueTag`, which handles:

- Rendering the link text when provided
- Rendering a dash (`-`) when text is falsy or empty

### Text Handling

```typescript
// Rendered inside EmptyValueTag:
// If text is truthy: renders as <span>{text}</span>
// If text is falsy: renders as <span data-testid="empty-value">-</span>
```

## Related Components

- **EmptyValueTag** (`@/components/core/Tags/EmptyValueTag`): Handles the text rendering and empty-value presentation
- **CodeDescriptionTag**: Similar component for displaying code-description pairs
- **ColorTag**: Enhanced link display with styling options

## Test Coverage

The component includes comprehensive unit tests:

- ✅ Renders link with text and opens in new tab by default
- ✅ Sets correct security attributes for new tab (`rel="noopener noreferrer"`)
- ✅ Opens in same tab when `sameTab` prop is true
- ✅ Has no `rel` attribute when opening in same tab
- ✅ Handles text rendering through EmptyValueTag

## Common Use Cases

1. **External Resources**: Links to documentation, external websites, or reporting portals
2. **Report Exports**: Generate download or preview links for reports
3. **Search Results**: Inline links in search results with consistent formatting
4. **Data Tables**: Clickable cells that navigate to detail pages

## Best Practices

1. **URL Validation**: Ensure URLs are valid before passing to the component
2. **New Tab Default**: Use the default behavior (new tab) for external URLs
3. **Same Tab for Local**: Use `sameTab={true}` for internal navigation routes
4. **Accessibility**: Consider adding title attributes or ARIA labels in parent components
5. **Empty Handling**: The EmptyValueTag will handle empty strings elegantly

## Dependencies

### Components

- **EmptyValueTag**: Renders the link text with empty-value fallback

### Types

- React `FC<>`: Functional Component type

## Notes

- The entire link text is wrapped by EmptyValueTag, so the component handles both value rendering and empty-state presentation
- For more advanced link styling or formatting, consider wrapping this component or using ColorTag
- Security attributes are only applied to cross-origin links (new tab) following security best practices
