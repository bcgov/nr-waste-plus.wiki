# LayoutSideNav

The `LayoutSideNav` component provides the main navigation menu for the application. It displays a hierarchical menu structure that adapts based on user roles and online/offline status.

## Props

This component does not accept any props. It manages its own state through context hooks and navigation logic.

## Usage

```tsx
import { LayoutSideNav } from '@/components/Layout/LayoutSideNav';

// Typically used within LayoutHeader
<Header>
  <LayoutSideNav />
</Header>
```

## Features

### Dynamic Menu Generation

The menu structure is generated dynamically based on:
- **Online/Offline Status**: Different routes for offline mode
- **User Roles**: Role-based menu filtering
- **Current Route**: Active state highlighting

### Menu Types

1. **Simple Links**: Direct navigation to pages
2. **Menu Items with Children**: Expandable sections with sub-items

### Active State Management

- Highlights current page in navigation
- Expands parent menus when child is active
- Updates automatically on route changes

### Responsive Behavior

- Collapsible on mobile devices
- Expandable/persistent on desktop
- Controlled by header menu button

## Structure

### Single Level Menu Item

```tsx
<SideNavLink
  as={Link}
  to={route.path}
  isActive={route.path === location.pathname}
  renderIcon={route.icon}
>
  {route.id}
</SideNavLink>
```

### Multi-Level Menu Item

```tsx
<SideNavMenu
  title={route.id}
  isActive={location.pathname.startsWith(route.path)}
  defaultExpanded={location.pathname.startsWith(route.path)}
  renderIcon={route.icon}
>
  {route.children?.map((childRoute) => (
    <SideNavMenuItem
      as={Link}
      to={childPath(route.path, childRoute)}
      isActive={childPath(route.path, childRoute) === location.pathname}
    >
      {renderIcon(childRoute)}
    </SideNavMenuItem>
  ))}
</SideNavMenu>
```

## State Management

### Layout State

```typescript
const { isSideNavExpanded } = useLayout();
```

Controls whether the side navigation is expanded or collapsed.

### Router State

```typescript
const location = useLocation();
```

Tracks current route for active state highlighting.

### Offline Mode

```typescript
const { isOnline } = useOfflineMode();
```

Determines which menu items to display based on connectivity.

### User Context

```typescript
const { user } = useAuth();
```

Accesses user roles for menu filtering.

## Menu Configuration

### getMenuEntries Function

```typescript
getMenuEntries(isOnline, user?.roles || [])
```

Returns filtered menu items based on:
- Network connectivity status
- User's assigned roles
- Route availability

### MenuItem Type

```typescript
type MenuItem = {
  id: string;           // Display name
  path: string;         // Route path
  icon?: Component;     // Optional Carbon icon
  children?: MenuItem[]; // Optional sub-items
}
```

## Icon Rendering

### Custom Icon Rendering

```typescript
const renderIcon = (route: MenuItem) => {
  const Icon = route.icon;
  return (
    <div className="cds--side-nav__icon">
      {Icon ? <Icon /> : null}
      <span className="cds--side-nav__link-text">{route.id}</span>
    </div>
  );
};
```

Creates a container with icon and text for menu items.

## Active State Logic

### Top-Level Links

```typescript
isActive={route.path === location.pathname}
```

Exact match for direct navigation items.

### Parent Menus

```typescript
isActive={location.pathname.startsWith(route.path)}
defaultExpanded={location.pathname.startsWith(route.path)}
```

Partial match for menu sections, automatically expands when child is active.

### Child Items

```typescript
isActive={childPath(route.path, childRoute) === location.pathname}
```

Exact match for sub-menu items.

## Path Construction

### Child Path Helper

```typescript
const childPath = (parentPath: string, route: MenuItem) =>
  `${parentPath}${route.path ? `/${route.path}` : ''}`;
```

Combines parent and child paths to create full route.

## Styling

### Icon Styling

```scss
.cds--side-nav__link-text {
  svg {
    margin-inline-end: 1.5rem;
    fill: var(--link-primary);
  }
}
```

### Design Tokens

- Icon color: `--link-primary`
- Spacing: 1.5rem margin after icons

## Accessibility

### Test IDs

All menu items have test IDs for testing:
- Links: `data-testid="side-nav-link-{route.id}"`
- Menus: `data-testid="side-nav-menu-{route.id}"`
- Sub-items: `data-testid="side-nav-menu-item-{childRoute.id}"`

### Keyboard Navigation

- Full keyboard support for all menu items
- Arrow keys navigate between items
- Enter/Space activate links
- Expandable menus support keyboard interaction

### Screen Readers

- Proper semantic HTML structure
- ARIA labels provided by Carbon components
- Active state announced to screen readers

## Dependencies

### Required Context Providers

- **LayoutProvider**: For side nav state management
- **AuthProvider**: For user role access
- **Router**: React Router for navigation

### Custom Hooks

- **useOfflineMode**: Detects online/offline status

### Carbon Components

- `SideNav`: Main navigation container
- `SideNavItems`: Wrapper for menu items
- `SideNavLink`: Single navigation link
- `SideNavMenu`: Expandable menu section
- `SideNavMenuItem`: Child menu item

## Integration Example

```tsx
import { BrowserRouter } from 'react-router-dom';
import { LayoutProvider } from '@/context/layout/LayoutProvider';
import { AuthProvider } from '@/context/auth/AuthProvider';
import { LayoutSideNav } from '@/components/Layout/LayoutSideNav';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LayoutProvider>
          <Header>
            <LayoutSideNav />
          </Header>
        </LayoutProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
```

## Menu Configuration Example

### routePaths.tsx

```typescript
export const getMenuEntries = (
  isOnline: boolean,
  userRoles: string[]
): MenuItem[] => {
  const allRoutes: MenuItem[] = [
    {
      id: 'Dashboard',
      path: '/dashboard',
      icon: Dashboard,
    },
    {
      id: 'Search',
      path: '/search',
      icon: Search,
      children: [
        { id: 'Waste Search', path: 'waste' },
        { id: 'Client Search', path: 'client' },
      ],
    },
  ];

  return filterByRoleAndStatus(allRoutes, isOnline, userRoles);
};
```

## Related Components

- **LayoutHeader**: Parent header component
- **Layout**: Main layout wrapper
- **ProtectedRoute**: Route protection based on roles

## Best Practices

1. **Route Configuration**: Keep all routes centralized in `routePaths.tsx`
2. **Role-Based Access**: Use role filtering for sensitive routes
3. **Offline Support**: Provide offline-capable routes when appropriate
4. **Icon Consistency**: Use Carbon icons for all menu items
5. **Active States**: Ensure active states are visually clear

## Responsive Behavior

### Mobile (< 672px)

- Collapsed by default
- Overlays content when expanded
- Full-screen navigation

### Tablet (672px - 1056px)

- Can be persistent or overlay
- Controlled by menu button

### Desktop (> 1056px)

- Can remain expanded
- Persistent option available
- Does not overlay content

## Notes

- Menu items automatically filter based on user permissions
- Online/offline status affects available routes
- Active states update automatically with navigation
- Expandable menus remember their state within the session
- Uses React Router's Link component for navigation
