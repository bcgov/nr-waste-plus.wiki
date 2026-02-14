# TooltipRoleBasedRedirectLinkTag

The `TooltipRoleBasedRedirectLinkTag` component combines role-based access control with tooltip functionality. It renders a `RoleBasedRedirectLinkTag` wrapped in a Carbon Design System `DefinitionTooltip`. The tooltip only displays when the user has permission to see the link, preventing tooltip hints from revealing hidden content to unauthorized users.

## Props

| Name           | Type       | Required | Description                                                                      |
|----------------|------------|----------|----------------------------------------------------------------------------------|
| `tooltip`      | `string`   | ✅       | The tooltip text to display on hover (only shown if user has allowed role)      |
| `text`         | `string`   | ✅       | The text to display for the link or plain text                                  |
| `url`          | `string`   | ✅       | The URL to redirect to when the link is clicked (only used if user has allowed role) |
| `allowedRoles` | `Role[]`   | ✅       | Array of Role objects that are permitted to see the link and tooltip            |
| `sameTab`      | `boolean`  | ❌       | If true, opens the link in the same tab. Default is false (new tab)            |

## Usage

```tsx
import TooltipRoleBasedRedirectLinkTag from '@/components/waste/TooltipRoleBasedRedirectLinkTag';

// Show link and tooltip only to ADMIN users
<TooltipRoleBasedRedirectLinkTag 
  text="Admin Panel" 
  url="https://admin.example.com"
  allowedRoles={[{ role: 'ADMIN' }]}
  tooltip="Access the system administration panel"
/>

// Multiple allowed roles with same tab navigation
<TooltipRoleBasedRedirectLinkTag 
  text="Settings" 
  url="/settings"
  allowedRoles={[{ role: 'ADMIN' }, { role: 'MANAGER' }]}
  tooltip="Configure application settings and preferences"
  sameTab
/>

// Manager and Supervisor roles only
<TooltipRoleBasedRedirectLinkTag 
  text="Team Reports" 
  url="/reports/team"
  allowedRoles={[{ role: 'MANAGER' }, { role: 'SUPERVISOR' }]}
  tooltip="View detailed team performance reports"
/>
```

## Behavior

- **Conditional rendering**: The tooltip wrapper only renders when the user has one of the allowed roles, preventing tooltip visibility to unauthorized users
- **Unauthorized users**: Users without allowed roles see plain text without the tooltip element in the DOM
- **Authorized users**: Users with allowed roles see the link wrapped in a tooltip that displays on hover
- **Tooltip display**: When visible, the tooltip appears at the top with automatic hover activation
- **Link behavior**: All link functionality (target, rel attributes) is inherited from the underlying `RoleBasedRedirectLinkTag` component
- **State tracking**: Uses internal state to track whether the link is rendered, ensuring the tooltip only wraps the link when it's actually displayed

## Technical Details

- Combines `RoleBasedRedirectLinkTag` with Carbon's `DefinitionTooltip` component
- Uses `useState` to track the render state of the `RoleBasedRedirectLinkTag` via its `onRenderStateChange` callback
- The tooltip wrapper conditionally renders based on `isLinkRendered` state, which is updated when the user's role status changes
- Delegates all role-based access control logic to `RoleBasedRedirectLinkTag` and all tooltip behavior to `DefinitionTooltip`
- Provides security-conscious UI: information hints are hidden from users who don't have access to the underlying functionality

## Security Considerations

- The tooltip definition only appears in the DOM when the user has allowed roles
- This prevents information disclosure attacks where unauthorized users might infer system functionality from tooltip hints
- Unauthorized users see plain text without any indication that additional features exist for other users
