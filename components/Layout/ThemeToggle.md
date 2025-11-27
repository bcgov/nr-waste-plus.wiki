# ThemeToggle

The `ThemeToggle` component provides an animated toggle switch that allows users to switch between light and dark themes. It features a sliding circle animation with theme-appropriate icons.

## Props

This component does not accept any props. It manages its own state through the `useTheme` context hook.

## Usage

```tsx
import ThemeToggle from '@/components/Layout/ThemeToggle';

<ThemeToggle />
```

## Features

### Theme States

The component supports two theme modes:

- **Light Mode (g10)**: Displays a sun icon (`LightFilled`)
- **Dark Mode**: Displays a moon icon (`AsleepFilled`)

### Interactive Controls

- **Click**: Toggle between themes
- **Keyboard**: Press `Enter` or `Space` to toggle
- **Accessibility**: Proper ARIA labels for screen readers

### Animation

The toggle features a smooth sliding animation:
- Circle slides left for light mode
- Circle slides right for dark mode
- Transition duration: 0.3s with ease-in-out timing

## Theme Integration

The component uses the `useTheme` hook to:
- Access the current theme state
- Toggle between theme modes
- Persist theme preferences

```typescript
const { theme, toggleTheme } = useTheme();
```

## Visual Design

### Light Mode (Off State)
- Background: White
- Circle position: Left (0px)
- Circle background: Brand color
- Icon: Sun (light filled)

### Dark Mode (On State)
- Background: Dark gray (gray-100)
- Circle position: Right (24px translated)
- Circle background: White
- Icon: Moon (asleep filled)

## Styling

### Base Styles

```scss
.theme-toggle {
  width: 3rem;
  height: 1.5rem;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  padding: 0.188rem;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
```

### Circle Animation

```scss
.circle {
  width: 1.125rem;
  height: 1.125rem;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: transform 0.3s, background-color 0.3s;
  background-color: var(--background-brand);
}
```

### State Classes

```scss
&.off {
  background-color: white;
  .circle {
    transform: translateX(0);
  }
}

&.on {
  background-color: gray-100;
  .circle {
    transform: translateX(24px);
    background-color: white;
  }
}
```

### Design Tokens

- Light mode background: `colors.$white`
- Dark mode background: `colors.$gray-100`
- Brand color: `--background-brand`
- Icon size: 3.125rem × 3.125rem

## Accessibility

### ARIA Labels

- Light mode icon: `aria-label="light mode"`
- Dark mode icon: `aria-label="dark mode"`

### Keyboard Support

```typescript
onKeyDown={(e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    toggleTheme();
  }
}}
```

### Focus Management

- Component has `tabIndex={0}` for keyboard navigation
- Role is set to `button` for proper semantics

## Use Cases

1. **Header Actions**: Typically placed in the global header bar
2. **User Preferences**: Part of the user settings interface
3. **Accessibility**: Helps users with visual preferences or requirements

## Dependencies

### Required Context

- **ThemeProvider**: Must be wrapped in ThemeProvider to access theme state

### Carbon Icons

- `LightFilled`: Sun icon for light mode
- `AsleepFilled`: Moon icon for dark mode

## Integration Example

```tsx
import { ThemeProvider } from '@/context/theme/ThemeProvider';
import ThemeToggle from '@/components/Layout/ThemeToggle';

function App() {
  return (
    <ThemeProvider>
      <Header>
        <HeaderGlobalAction>
          <ThemeToggle />
        </HeaderGlobalAction>
      </Header>
    </ThemeProvider>
  );
}
```

## Related Components

- **LayoutHeaderGlobalBar**: Contains ThemeToggle as a global action
- **LayoutHeader**: Parent component that displays the header bar

## Best Practices

1. **Single Instance**: Use only one ThemeToggle per application
2. **Theme Provider**: Always wrap in ThemeProvider context
3. **Persistent Placement**: Keep in a consistent location (typically header)
4. **Accessibility**: Ensure keyboard navigation and screen reader support

## Notes

- Theme changes are persisted across sessions
- The component follows Carbon Design System patterns
- Icons are properly sized and colored based on current theme
- Smooth transitions enhance user experience

