# LayoutHeader

The `LayoutHeader` component serves as the main application header, providing navigation controls, branding, global actions, and user interface elements. It integrates Carbon Design System's header components with custom functionality.

## Props

This component does not accept any props. It manages its own state through context hooks.

## Usage

```tsx
import { LayoutHeader } from '@/components/Layout/LayoutHeader';

// Typically used within HeaderContainer
<HeaderContainer render={LayoutHeader} />
```

## Features

### Core Elements

1. **Skip to Content**: Accessibility feature for keyboard navigation
2. **Menu Toggle Button**: Opens/closes the side navigation
3. **Application Name**: Clickable logo/name linking to dashboard
4. **Global Actions Bar**: Theme toggle and user profile button
5. **Header Panel**: Expandable user profile panel
6. **Side Navigation**: Full application navigation menu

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
  aria-label={isSideNavExpanded ? 'Close menu' : 'Open menu'}
  isActive={isSideNavExpanded}
  onClick={toggleSideNav}
/>
```

### HeaderName

Application branding with navigation:

```tsx
<HeaderName as={Link} to={'/dashboard'} prefix="">
  {appName}
</HeaderName>
```

### Integrated Components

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

### Navigation Target

The HeaderName links to the dashboard route by default:

```typescript
as={Link} to={'/dashboard'}
```

## Styling

### Base Styles

```scss
.bc-header {
  // Custom header styling
}

.header__name {
  margin-left: 0.9375rem;
  color: white;
}

.header__menu-toggle {
  color: white;
}
```

### Responsive Adjustments

```scss
@include breakpoint-down(lg) {
  .header__name {
    margin-left: 0;      
    padding: 0;
  }
}
```

### Design Tokens

- Text color: `colors.$white`
- Active state: `--layer-selected-inverse`
- Icon fill: currentColor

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

### React Router

- Uses `Link` component for navigation
- Requires `BrowserRouter` or similar router wrapper

### Carbon Components

- `Header`: Main header container
- `HeaderMenuButton`: Side nav toggle
- `HeaderName`: Application branding
- `SkipToContent`: Accessibility feature

## Integration Example

```tsx
import { HeaderContainer } from '@carbon/react';
import { LayoutProvider } from '@/context/layout/LayoutProvider';
import { LayoutHeader } from '@/components/Layout/LayoutHeader';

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
<Header>
  <SkipToContent />
  <HeaderMenuButton />
  <HeaderName>
    {appName}
  </HeaderName>
  <LayoutHeaderGlobalBar>
    - ThemeToggle
    - UserProfile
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
