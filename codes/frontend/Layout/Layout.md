# Layout

The `Layout` component serves as the main application wrapper that provides the overall structure for the application. It combines the header, side navigation, and content area into a cohesive layout system using Carbon Design System components.

## Props

| Name       | Type          | Required | Description                                      |
|------------|---------------|----------|--------------------------------------------------|
| `children` | `ReactNode`   | ✅       | The main content to be rendered in the layout    |

## Usage

```tsx
import Layout from '@/components/Layout';

function App() {
  return (
    <Layout>
      <YourPageContent />
    </Layout>
  );
}
```

## Features

### Header Container

Uses Carbon's `HeaderContainer` component to render the `LayoutHeader`, which includes:

- Application name and branding
- Side navigation toggle
- Global action buttons (theme toggle, user profile)
- User preference displays (client/district selection)

### Content Area

Wraps children in a Carbon `Content` component with a `Grid` layout that:

- Provides consistent spacing and alignment
- Uses no gutter spacing for full-width layouts
- Adapts to different screen sizes responsively

### Layout Context

The component is wrapped in a `LayoutProvider` context that manages:

- Side navigation expanded/collapsed state
- Header panel open/closed state
- Layout-related UI interactions

## Architecture

```text
<LayoutProvider>
  <HeaderContainer>
    <LayoutHeader>
      - Side Nav Toggle
      - App Name
      - Global Actions
      - Header Panel
      - Side Navigation
    </LayoutHeader>
  </HeaderContainer>
  <Content>
    <Grid>
      {children}
    </Grid>
  </Content>
</LayoutProvider>
```

## Dependencies

### Required Context Providers

The Layout component requires the following context providers to be available higher in the component tree:

- **AuthProvider**: For user authentication and authorization
- **PreferenceProvider**: For storing user preferences
- **ThemeProvider**: For theme toggling functionality
- **QueryClientProvider**: For React Query functionality

### Carbon Components

- `HeaderContainer`: Provides the header wrapper
- `Content`: Main content container
- `Grid`: Responsive grid system

## Integration Example

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/context/auth/AuthProvider';
import { PreferenceProvider } from '@/context/preference/PreferenceProvider';
import { ThemeProvider } from '@/context/theme/ThemeProvider';
import Layout from '@/components/Layout';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <PreferenceProvider>
              <Layout>
                <AppRoutes />
              </Layout>
            </PreferenceProvider>
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

## Styling

The layout uses Carbon Design System's grid system with a custom class:

```scss
.layout-grid {
  // Custom grid styling
}

.cds--grid--no-gutter {
  // Removes default gutter spacing
}
```

## Related Components

- **LayoutHeader**: The main header component with navigation and actions
- **LayoutSideNav**: Side navigation menu with routes
- **LayoutHeaderPanel**: User profile panel
- **LayoutHeaderGlobalBar**: Global action buttons in the header

## Best Practices

1. **Single Layout per App**: Use only one Layout component as the main wrapper
2. **Proper Context Nesting**: Ensure all required context providers are available
3. **Content Organization**: Keep page-specific content as children, not layout elements
4. **Responsive Design**: The layout automatically adapts to different screen sizes

## Notes

- The layout is designed to work with React Router for navigation
- Side navigation state persists within the LayoutProvider context
- The component follows Carbon Design System patterns for application shells

