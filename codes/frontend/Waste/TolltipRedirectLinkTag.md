# TooltipRedirectLinkTag

The `TooltipRedirectLinkTag` component wraps `RedirectLinkTag` with a Carbon `DefinitionTooltip` so users get contextual help while keeping the link behavior centralized.

## Props

| Name      | Type      | Required | Description                                                                     |
| --------- | --------- | -------- | ------------------------------------------------------------------------------- |
| `tooltip` | `string`  | ✅       | Tooltip text shown on hover                                                     |
| `text`    | `string`  | ✅       | Link text passed to `RedirectLinkTag`                                           |
| `url`     | `string`  | ✅       | Target URL passed to `RedirectLinkTag`                                          |
| `sameTab` | `boolean` | ❌       | If `true`, link opens in current tab (`_self`); otherwise in new tab (`_blank`) |

## Usage

```tsx
import TooltipRedirectLinkTag from '@/components/waste/TooltipRedirectLinkTag';

<TooltipRedirectLinkTag
  text="Documentation"
  url="https://docs.example.com"
  tooltip="Click to view full documentation"
/>

<TooltipRedirectLinkTag
  text="Internal Guide"
  url="/guides/internal"
  tooltip="Internal process guide"
  sameTab
/>
```

## Structure

```tsx
<DefinitionTooltip definition={tooltip} align="top" openOnHover>
  <RedirectLinkTag text={text} url={url} sameTab={sameTab} />
</DefinitionTooltip>
```

## Behavior

- Tooltip is aligned to the top (`align="top"`).
- Tooltip opens on hover (`openOnHover`).
- Link rendering is delegated to `RedirectLinkTag`.
- Link target/security behavior (`target`, `rel`) follows `RedirectLinkTag` rules.
- Empty text behavior also follows `RedirectLinkTag` (through `EmptyValueTag`).

## Test Coverage

- Renders a link and tooltip text.
- Passes `text` and `url` props to the link component.
- Respects default new-tab behavior.
- Respects `sameTab={true}` behavior.
- Renders the tooltip wrapper around the link.

## Related Components

- `RedirectLinkTag`
- `RoleBasedRedirectLinkTag`
- `TooltipRoleBasedRedirectLinkTag`
