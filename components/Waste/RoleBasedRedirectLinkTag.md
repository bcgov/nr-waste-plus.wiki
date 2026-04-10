# RoleBasedRedirectLinkTag

The `RoleBasedRedirectLinkTag` component conditionally renders a clickable redirect link based on the authenticated user's assigned roles. If the user has one of the allowed roles, the component renders a `RedirectLinkTag`. Otherwise, it renders plain text without link functionality. This component is useful for role-based access control in UI elements.

## Props

| Name                  | Type                        | Required | Description                                                                          |
| --------------------- | --------------------------- | -------- | ------------------------------------------------------------------------------------ |
| `text`                | `string`                    | ✅       | The text to display for the link or plain text                                       |
| `url`                 | `string`                    | ✅       | The URL to redirect to when the link is clicked (only used if user has allowed role) |
| `allowedRoles`        | `Role[]`                    | ✅       | Array of Role enum values permitted to see and interact with the link                |
| `sameTab`             | `boolean`                   | ❌       | If true, opens the link in the same tab. Default is false (new tab)                  |
| `onRenderStateChange` | `(isLink: boolean) => void` | ❌       | Optional callback invoked whenever render state changes (link vs plain text)         |

## Usage

```tsx
import RoleBasedRedirectLinkTag from '@/components/waste/RoleBasedRedirectLinkTag';
import { Role } from '@/context/auth/types';

// Only shows as link if user has 'ADMIN' role
<RoleBasedRedirectLinkTag
  text="Admin Dashboard"
  url="https://admin.example.com"
  allowedRoles={[Role.ADMIN]}
/>

// Multiple allowed roles
<RoleBasedRedirectLinkTag
  text="Reports"
  url="/reports"
  allowedRoles={[Role.ADMIN, Role.DISTRICT_MANAGER]}
  sameTab
/>

// With callback to track render state
const [isLinked, setIsLinked] = useState(false);
<RoleBasedRedirectLinkTag
  text="Special Feature"
  url="/feature"
  allowedRoles={[Role.VIEWER, Role.SUBMITTER]}
  onRenderStateChange={setIsLinked}
/>
```

## Role Types

The `Role` enum includes:

- `ADMIN`: Administrative users
- `VIEWER`: Read-only access users
- `SUBMITTER`: Users who can submit data
- `DISTRICT_MANAGER`: District-level managers
- `AREA_MANAGER`: Area-level managers

## Behavior

### When User Has Allowed Role

- Component renders the `RedirectLinkTag` with the provided text and URL
- The link is clickable and behaves according to the `sameTab` prop
- Uses the same security attributes and empty-value handling as `RedirectLinkTag`

### When User Lacks Allowed Role

- Component renders plain text wrapped in a `<span>` element
- No link functionality is available
- Text is displayed as-is without any EmptyValueTag wrapping

### Role Matching

- Uses Set-based comparison for efficient role checking
- Checks if any of the user's roles appear in the `allowedRoles` array
- Handles edge cases:
  - User has no roles: renders as plain text
  - User is undefined/not authenticated: renders as plain text
  - Empty `allowedRoles` array: user cannot access the link

### Callback Notification

- The `onRenderStateChange` callback fires via `useEffect` whenever `isUserAllowed` changes
- Called with `true` when rendering as a link, `false` when rendering as plain text
- Useful for parent components that need to adapt layout, styling, or conditional rendering based on link visibility

## Implementation Details

### Component Structure

```typescript
const userRoles = user?.roles ?? [];
const allowedRoleNames = new Set(allowedRoles);
const isUserAllowed = userRoles.some((userRole) =>
  allowedRoleNames.has(userRole.role),
);
```

### Rendering Logic

```tsx
if (isUserAllowed) {
  return <RedirectLinkTag text={text} url={url} sameTab={sameTab} />;
}
return <span>{text}</span>;
```

### Dependencies

- **`useAuth` hook**: Retrieves authenticated user and their roles
- **`RedirectLinkTag` component**: Used for rendering authorized links
- **`useEffect` hook**: Triggers `onRenderStateChange` callback when visibility changes

## Test Coverage

The component includes comprehensive unit tests:

- ✅ Renders RedirectLinkTag when user has the allowed role
- ✅ Renders RedirectLinkTag when user has one of multiple allowed roles
- ✅ Renders plain text when user lacks allowed role
- ✅ Renders plain text when user has no roles
- ✅ Renders plain text when user is undefined/not authenticated
- ✅ Handles multiple user roles with single allowed role
- ✅ Callback fires with correct isUserAllowed state

## Related Components

- **RedirectLinkTag** (`@/components/waste/RedirectLinkTag`): The underlying link component used for authorized users
- **HeaderPanelProfile**: Uses role-based access patterns
- **Data Tables**: Often use role-based conditional rendering

## Security Considerations

### Client-Side Authorization

This component provides **UI-level access control** only. Always ensure:

- Backend APIs validate user permissions independently
- Sensitive operations are protected server-side
- Role-based visibility is not the only security layer

### Role Enum Validation

- The component validates that provided roles are valid `Role` enum values
- Type safety ensures only valid roles can be passed to `allowedRoles`

## Best Practices

1. **Role Validation**: Always import `Role` from `@/context/auth/types`
2. **Server-Side Authorization**: Validate permissions on the backend
3. **Accessible Text**: Use clear, descriptive text even when not linkified
4. **Callback Usage**: Use `onRenderStateChange` for analytics or UI updates
5. **Consistent URLs**: Use same URLs as backend authorization logic

## Common Use Cases

1. **Admin-Only Features**: Restrict administrative tools to admin users
2. **Role-Specific Reports**: Show different reports based on user role
3. **Conditional Navigation**: Hide navigation links from unauthorized users
4. **Export Controls**: Restrict export/download functionality by role
5. **Feature Toggles**: Show experimental features to specific roles
