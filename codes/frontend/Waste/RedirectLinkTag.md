# RedirectLinkTag

`RedirectLinkTag` renders a link-like value using `EmptyValueTag` and decides whether navigation should use TanStack Router `Link` or a native anchor element.

## Rationale

Use `RedirectLinkTag` when a value should look like the app's standard empty-value tag but still behave like a safe link. The component centralizes internal-versus-external link handling and the default security attributes for new-tab anchors.

## Source References

- Source: `frontend/src/components/waste/RedirectLinkTag/index.tsx`
- Tests: `frontend/src/components/waste/RedirectLinkTag/index.unit.test.tsx`

## Props

| Name | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `text` | `string` | Yes | — | Value passed through to `EmptyValueTag`. |
| `url` | `string` | Yes | — | Target URL or route string. |
| `sameTab` | `boolean` | No | `false` | When `true`, opens in the current tab (`_self`). |
| `clearSearch` | `boolean` | No | `true` | Only applicable for internal routes with `sameTab=true`. When `false`, the current URL's search params are inherited during navigation. When `true` or omitted, search params are cleared (only params embedded in `url` are forwarded). |

## URL Classification

The component treats a URL as internal only when it is path-only:

- starts with `/`
- does not start with `//`

Examples:

- `/search?term=value` — internal
- `/details/123` — internal
- `//example.com/path` — external
- `https://example.com/path` — external

## Behavior

- Internal URL + `sameTab=true` renders TanStack Router `Link`.
- When the URL contains embedded query params (contains `?`), they are passed to `to` directly so TanStack Router parses them from the string, avoiding re-encoding of numeric values.
- When the URL has no embedded query params and `clearSearch !== false`, `search={}` is passed to prevent inheriting the current route's search params.
- When `clearSearch=false`, the `search` prop is omitted from `Link`, allowing the current URL's search params to be inherited.
- Any other combination renders a native anchor.
- Anchor rendering uses `_self` when `sameTab=true`.
- Anchor rendering uses `_blank` plus `rel="noopener noreferrer"` when `sameTab` is omitted or false.
- Display text and empty-value fallback remain delegated to `EmptyValueTag`.

## Examples

### Happy path: external URL opens in a new tab safely

```tsx
import RedirectLinkTag from '@/components/waste/RedirectLinkTag';

<RedirectLinkTag text="Open Docs" url="https://example.com/docs" />;
```

### Edge case: internal path without `sameTab` still uses an anchor

```tsx
<RedirectLinkTag text="Open Search" url="/search?term=wood" />;
```

That case opens in a new tab and does not use SPA navigation, which is intentional in the current implementation.

## Security Notes

- New-tab anchors always set `rel="noopener noreferrer"`.
- Same-tab anchors omit `rel`.
- Absolute same-origin URLs are still treated as external and do not use router navigation.

## Known Constraints

- Only path-only URLs are considered internal. Absolute URLs are always treated as external, even when they point back to the same host.
- Internal URLs without `sameTab` do not use TanStack Router navigation.
- Protocol-relative URLs are treated as external.

## Testing Notes

Current unit coverage verifies:

- external URLs default to `_blank` with `noopener noreferrer`
- internal path-only URLs with `sameTab=true` render TanStack `Link`
- external URLs with `sameTab=true` render anchors with `_self`
- absolute same-origin URLs remain external
- protocol-relative URLs remain external
- internal URLs without `sameTab` still render `_blank` anchors

## Change Impact

- `codes/frontend/Components.md` — catalog entry points to this page.
- `codes/frontend/Waste/RoleBasedRedirectLinkTag.md` — composes this component for authorized links.
- `codes/frontend/Waste/TolltipRedirectLinkTag.md` — wraps this component with tooltip behavior.

## See Also

- [RoleBasedRedirectLinkTag](RoleBasedRedirectLinkTag)
- [TooltipRedirectLinkTag](TolltipRedirectLinkTag)
- [Components](../Components)
