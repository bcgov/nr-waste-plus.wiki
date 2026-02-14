# RoleBasedRedirectLinkTag

The `RoleBasedRedirectLinkTag` component conditionally renders a clickable redirect link based on the authenticated user's assigned roles. If the user has one of the allowed roles, the component renders a `RedirectLinkTag`. Otherwise, it renders plain text without link functionality. This component is useful for role-based access control in UI elements.

## Props

| Name                  | Type         | Required | Description                                                                                   |
|-----------------------|--------------|----------|-----------------------------------------------------------------------------------------------|
| `text`                | `string`     | ✅       | The text to display for the link or plain text                                               |
| `url`                 | `string`     | ✅       | The URL to redirect to when the link is clicked (only used if user has allowed role)         |
| `allowedRoles`        | `Role[]`     | ✅       | Array of Role objects that are permitted to see and interact with the link                   |
| `sameTab`             | `boolean`    | ❌       | If true, opens the link in the same tab. Default is false (new tab)                         |
| `onRenderStateChange` | `(isLink: boolean) => void` | ❌ | Callback invoked whenever the render state changes (link vs plain text). Useful for conditional rendering or styling in parent components |

## Usage

```tsx
import RoleBasedRedirectLinkTag from '@/components/waste/RoleBasedRedirectLinkTag';

// Only shows as link if user has 'ADMIN' role
<RoleBasedRedirectLinkTag 
  text="Admin Dashboard" 
  url="https://admin.example.com"
  allowedRoles={[{ role: 'ADMIN' }]}
/>

// Multiple allowed roles
<RoleBasedRedirectLinkTag 
  text="Reports" 
  url="/reports"
  allowedRoles={[{ role: 'ADMIN' }, { role: 'MANAGER' }]}
  sameTab
/>

// With callback to track render state
const [isLinked, setIsLinked] = useState(false);
<RoleBasedRedirectLinkTag 
  text="Special Feature" 
  url="/feature"
  allowedRoles={[{ role: 'PREMIUM_USER' }]}
  onRenderStateChange={setIsLinked}
/>
```

## Behavior

- **User has allowed role**: Renders a `RedirectLinkTag` component with the specified URL and link behavior
- **User lacks allowed role**: Renders plain text (`<span>`) without any link functionality
- **Role matching**: Uses a Set-based comparison to efficiently check if any of the user's roles match the `allowedRoles` array
- **Callback notification**: The `onRenderStateChange` callback is triggered whenever the render state changes (user gains/loses permission), useful for parent components that need to adapt their layout or styling
- **Authentication context**: Automatically retrieves the authenticated user and their roles from the `useAuth` hook

## Technical Details

- Uses the `useAuth` hook from `@/context/auth` to access the authenticated user's roles
- Leverages the `RedirectLinkTag` component for consistent link rendering
- The `onRenderStateChange` callback is invoked via `useEffect` whenever the `isUserAllowed` state changes, allowing parent components to react to permission changes
