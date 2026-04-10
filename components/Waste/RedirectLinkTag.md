# RedirectLinkTag

`RedirectLinkTag` renders a link-like value using `EmptyValueTag`.
It chooses React Router navigation (`Link`) or a native anchor (`a`)
based on URL type and `sameTab`.

## Props

| Name | Type | Required | Description |
| --- | --- | --- | --- |
| `text` | `string` | Yes | Text value rendered inside `EmptyValueTag`. |
| `url` | `string` | Yes | Target URL or route. |
| `sameTab` | `boolean` | No | If true, open in current tab. |

## URL Classification

Internal URLs are **path-only**, starting with `/` but not `//`:

- `/search?term=value` — internal ✓
- `/details/123` — internal ✓
- `//example.com/path` — external (protocol-relative) ✗
- `https://example.com/path` — external (absolute) ✗

External URLs include protocols and/or domains.

## Usage

```tsx
import RedirectLinkTag from '@/components/waste/RedirectLinkTag';

// External URL (default): new tab with security attrs
<RedirectLinkTag text="Open Docs" url="https://example.com/docs" />

// Internal path + sameTab: SPA navigation with React Router
<RedirectLinkTag text="Open Details" url="/details/123" sameTab />

// External URL + sameTab: standard anchor in current tab
<RedirectLinkTag text="Open External" url="https://example.com" sameTab />
```

## Behavior

### Rendering Rules

- If URL is path-only (starts with `/` and not `//`)
  and `sameTab` is `true`: render React Router `Link`.
- Otherwise: render anchor `a`.

### Target and Rel Attributes

When anchor `a` is rendered:

- `sameTab=true` uses `target="_self"` and no `rel`.
- `sameTab` omitted/`false` uses `target="_blank"`
  with `rel="noopener noreferrer"`.

When React Router `Link` is rendered:

- No `target` or `rel` attributes are set.

## Implementation Notes

- Path-only detection: URL must start with `/`
  and must not start with `//`.
- Absolute same-origin URLs (e.g., `https://localhost/path`)
  are treated as external to prevent misuse with React Router.
- Text rendering and empty fallback (`-`) are delegated to `EmptyValueTag`.

## Security Considerations

- New-tab anchor navigation sets `rel="noopener noreferrer"`.
- This protects against opener access and referrer leakage.
- Same-tab navigation does not set `rel`.

## Related Components

- `EmptyValueTag`: value/empty-state rendering.
- `CodeDescriptionTag`: display for code-description content.
- `TolltipRedirectLinkTag`: tooltip wrapper around redirect links.

## Test Coverage

The unit tests validate:

- External URLs default to `_blank` with `noopener noreferrer`.
- Internal path-only URL with `sameTab=true` renders React Router `Link`.
- External URL with `sameTab=true` renders anchor with `_self`.
- Absolute same-origin URLs are treated as external.
- Protocol-relative URLs are treated as external.
- Internal path-only URLs default to `_blank` anchor.
