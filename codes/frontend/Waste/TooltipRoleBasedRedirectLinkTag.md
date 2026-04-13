# TooltipRoleBasedRedirectLinkTag

The `TooltipRoleBasedRedirectLinkTag` component combines role-based access control and tooltip behavior. It renders `RoleBasedRedirectLinkTag` and wraps it in Carbon `DefinitionTooltip` only when the user is authorized and the link is actually rendered.

## Props

| Name           | Type      | Required | Description                                                                  |
| -------------- | --------- | -------- | ---------------------------------------------------------------------------- |
| `tooltip`      | `string`  | ✅       | Tooltip text shown only when the link is visible to the user                 |
| `text`         | `string`  | ✅       | Text for the link or fallback plain text                                     |
| `url`          | `string`  | ✅       | Target URL passed to the underlying redirect link                            |
| `allowedRoles` | `Role[]`  | ✅       | Array of allowed `Role` enum values                                          |
| `sameTab`      | `boolean` | ❌       | If `true`, link opens in current tab (`_self`); otherwise new tab (`_blank`) |

## Usage

```tsx
import TooltipRoleBasedRedirectLinkTag from '@/components/waste/TooltipRoleBasedRedirectLinkTag';
import { Role } from '@/context/auth/types';

<TooltipRoleBasedRedirectLinkTag
  text="Admin Panel"
  url="https://admin.example.com"
  allowedRoles={[Role.ADMIN]}
  tooltip="Access the system administration panel"
/>

<TooltipRoleBasedRedirectLinkTag
  text="Settings"
  url="/settings"
  allowedRoles={[Role.ADMIN, Role.DISTRICT_MANAGER]}
  tooltip="Configure application settings and preferences"
  sameTab
/>
```

## Rendering Flow

1. The component renders `RoleBasedRedirectLinkTag` and passes `onRenderStateChange`.
2. `RoleBasedRedirectLinkTag` reports whether it rendered a link (`true`) or plain text (`false`).
3. If `isLinkRendered` is `false`, `TooltipRoleBasedRedirectLinkTag` returns the role-based element directly (no tooltip wrapper).
4. If `isLinkRendered` is `true`, it wraps the element with `DefinitionTooltip`.

## Behavior

- Authorized users see a clickable link with tooltip on hover.
- Unauthorized users see only plain text (`span`) and no tooltip wrapper.
- Tooltip alignment is fixed to `top`.
- Tooltip opens on hover via `openOnHover`.
- Link navigation and security attributes are delegated to `RedirectLinkTag` through `RoleBasedRedirectLinkTag`.

## Implementation Details

```tsx
const [isLinkRendered, setIsLinkRendered] = useState(false);

const roleBasedLink = (
  <RoleBasedRedirectLinkTag
    text={text}
    url={url}
    sameTab={sameTab}
    allowedRoles={allowedRoles}
    onRenderStateChange={setIsLinkRendered}
  />
);

if (!isLinkRendered) {
  return roleBasedLink;
}

return (
  <DefinitionTooltip definition={tooltip} align="top" openOnHover>
    {roleBasedLink}
  </DefinitionTooltip>
);
```

## Test Coverage

- Renders tooltip-wrapped link when user has an allowed role.
- Does not render tooltip wrapper when user lacks permission.
- Renders restricted text as plain `span` for unauthorized users.
- Passes through `text`, `url`, and `sameTab` props.
- Handles empty roles and undefined user correctly.

## Security Notes

- Tooltip content is not wrapped/rendered for unauthorized users.
- This reduces UI-level information leakage about privileged actions.
- Authorization remains client-side presentation only; backend authorization is still required.

## Related Components

- `RoleBasedRedirectLinkTag`
- `RedirectLinkTag`
- `TooltipRedirectLinkTag`
