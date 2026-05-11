# LayoutHeader

The `LayoutHeader` component serves as the main application header, providing navigation controls, branding, global actions, and user interface elements. It integrates Carbon Design System's header components with custom functionality.

## Props

This component does not accept any props. It manages its own state through context hooks.

## Usage

```tsx
import { LayoutHeader } from "@/components/Layout/LayoutHeader";

// Typically used within HeaderContainer
<HeaderContainer render={LayoutHeader} />;
```

## Features

### Core Elements

1. **Skip to Content**: Accessibility feature for keyboard navigation
2. **Menu Toggle Button**: Opens/closes the side navigation with dynamic aria-label
3. **Application Name with Environment**: Linked logo/name with optional environment indicator (e.g., "Env. Test" for non-production environments)
4. **Global Actions Bar**: Theme toggle and user profile button
5. **User Profile**: Avatar, client/district display, and expandable profile panel
6. **Status Indicator**: Shows selected client (BCeID Business) or district (IDIR) directly in header
7. **Side Navigation**: Full application navigation menu

### Responsive Behavior

The header adapts to different screen sizes:

- Mobile: Compact layout with hamburger menu
- Tablet: Intermediate layout
- Desktop: Full layout with expanded options

## Sub-Components

### HeaderMenuButton

Controls the side navigation visibility:

```tsx
<HeaderMenuButton
  aria-label={isSideNavExpanded ? "Close menu" : "Open menu"}
  isActive={isSideNavExpanded}
  onClick={toggleSideNav}
/>
```

### HeaderName

Application branding with navigation:

```tsx
<HeaderName as={Link} to={"/dashboard"} prefix="">
  <span>{appName}</span>
  {!isProd && <span>Env. {formattedEnvName}</span>}
</HeaderName>
```

### LayoutHeaderGlobalBar

The global action bar includes:

```tsx
<HeaderGlobalBar>
  <HeaderGlobalAction>
    <ThemeToggle />
  </HeaderGlobalAction>

  <HeaderGlobalAction
    onClick={toggleHeaderPanel}
    isActive={isHeaderPanelOpen}
    className="profile-action-button"
  >
    <AvatarImage
      userName={`${user?.firstName} ${user?.lastName}`}
      size="small"
    />
    {user?.idpProvider === "BCEIDBUSINESS" ? (
      <ClientDisplay isActive={isHeaderPanelOpen} />
    ) : (
      <DistrictDisplay isActive={isHeaderPanelOpen} />
    )}
  </HeaderGlobalAction>
</HeaderGlobalBar>
```

Features:

- **Theme Toggle**: Switch between light/dark mode
- **User Profile Button**: Opens profile panel with theme icon and user avatar
- **Client/District Display**: Shows selected client (BCeID Business users) or district (IDIR users)
- Provider-based logic determines which selection interface to display

### Integrated Components (Rendered within LayoutHeader)

- **LayoutHeaderGlobalBar**: Global action buttons (theme, profile)
- **LayoutHeaderPanel**: User profile side panel
- **LayoutSideNav**: Main navigation menu

## State Management

The component uses the `useLayout` hook to manage:

```typescript
const { isSideNavExpanded, toggleSideNav } = useLayout();
```

- `isSideNavExpanded`: Boolean indicating side nav state
- `toggleSideNav`: Function to toggle side navigation

## Configuration

### Application Name

The app name is retrieved from environment variables:

```typescript
const appName = env.VITE_APP_NAME;
```

### Environment Name Display

The component conditionally displays the environment name:

```typescript
const formattedEnvName = getFormattedEnvName(env.VITE_NODE_ENV);
const isProd = env.VITE_NODE_ENV.endsWith("prod");
```

Environment name formatting rules:

- Must start with `openshift-` prefix (e.g., `openshift-test`, `openshift-staging`)
- The prefix is stripped and the remaining name is converted to sentence case
- No environment label is displayed when `isProd` is true (environment ends with 'prod')
- Example: `openshift-test` → "Env. Test" but `openshift-prod` → (hidden)

### Navigation Target

The HeaderName links to the dashboard route by default:

```typescript
as={Link} to={'/dashboard'}
```

## Styling

### Base Styles

Uses BC Government theme variables and Carbon Design System:

```scss
.#{vars.$bcgov-prefix}--header {
  .#{vars.$bcgov-prefix}--header__name {
    margin-left: 0.9375rem;
    color: colors.$white;

    &:hover {
      color: colors.$white;
    }

    span {
      display: flex;
      gap: 1.5rem;
    }
  }

  .#{vars.$bcgov-prefix}--header__menu-toggle {
    color: colors.$white;

    &.#{vars.$bcgov-prefix}--header__action--active {
      color: var(--#{vars.$bcgov-prefix}-layer-selected-inverse);
    }

    path {
      fill: currentColor;
    }
  }
}
```

### Responsive Adjustments

On large screens and below (`breakpoint-down(lg)`):

- Header name margin-left is set to 0
- Header name padding is removed to maximize space

### Design Tokens

- **Text color**: `colors.$white` (white text on dark header)
- **Active state**: `--bcgov-layer-selected-inverse` (inverse layer color when menu is active)
- **Icon fill**: Uses `currentColor` for proper color inheritance
- **Gap spacing**: 1.5rem between app name and environment label

## Accessibility

### Skip to Content

Provides keyboard users a way to skip navigation and jump directly to main content:

```tsx
<SkipToContent />
```

### ARIA Labels

- Header: `aria-label={appName}`
- Menu button: Dynamic label based on state
- Test ID: `data-testid="bc-header__header"`

### Keyboard Navigation

- Full keyboard support for all interactive elements
- Proper tab order and focus management
- Screen reader compatible

## Dependencies

### Required Context Providers

- **LayoutProvider**: Manages header and navigation state
- **ThemeProvider**: Required by ThemeToggle in global bar
- **AuthProvider**: Required by user profile components

### TanStack Router

- Uses `Link` component from `@tanstack/react-router` for navigation
- Requires the app to be wrapped in `<RouterProvider router={router} />`

### Carbon Components

- `Header`: Main header container
- `HeaderMenuButton`: Side nav toggle
- `HeaderName`: Application branding
- `SkipToContent`: Accessibility feature

## Integration Example

```tsx
import { HeaderContainer } from "@carbon/react";
import { LayoutProvider } from "@/context/layout/LayoutProvider";
import { LayoutHeader } from "@/components/Layout/LayoutHeader";

function App() {
  return (
    <LayoutProvider>
      <HeaderContainer render={LayoutHeader} />
      {/* Rest of app */}
    </LayoutProvider>
  );
}
```

## Structure

```text
<Header aria-label={appName} data-testid="bc-header__header">
  <SkipToContent />
  <HeaderMenuButton
    isActive={isSideNavExpanded}
    onClick={toggleSideNav}
  />
  <HeaderName as={Link} to={'/dashboard'}>
    <span>{appName}</span>
    {!isProd && <span>Env. {formattedEnvName}</span>}
  </HeaderName>
  <LayoutHeaderGlobalBar>
    <ThemeToggle />
    <AvatarImage size="small" />
    {isClientUser ? <ClientDisplay /> : <DistrictDisplay />}
  </LayoutHeaderGlobalBar>
  <LayoutHeaderPanel />
  <LayoutSideNav />
</Header>
```

## Related Components

- **Layout**: Parent container that uses LayoutHeader
- **LayoutHeaderGlobalBar**: Global actions section
- **LayoutHeaderPanel**: User profile panel
- **LayoutSideNav**: Navigation menu

## Best Practices

1. **Single Instance**: Use only one LayoutHeader per application
2. **HeaderContainer**: Always render through Carbon's HeaderContainer
3. **Context Providers**: Ensure all required contexts are available
4. **Environment Config**: Set `VITE_APP_NAME` in environment variables
5. **Router Integration**: Wrap in appropriate router provider

## Customization

### Changing Dashboard Link

Modify the `to` prop in HeaderName:

```tsx
<HeaderName as={Link} to={'/home'} prefix="">
```

### Branding

Update the application name in your `.env` file:

```env
VITE_APP_NAME="Your App Name"
```

## Notes

- The header is fixed at the top of the viewport
- Side navigation state persists across page navigation
- All interactive elements support keyboard and screen reader access
- The component follows BC Government design patterns
