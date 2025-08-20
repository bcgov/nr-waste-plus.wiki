# Notification Context

The **Notification Context** provides a simple way to display toast notifications anywhere in your React application. It centralizes notification logic and ensures a consistent user experience for transient messages such as success, error, or informational alerts.

## Usage

### Provider

Wrap your application (or a subtree) with the `NotificationProvider` to enable notification context:

```tsx
import { NotificationProvider } from 'src/context/notification/NotificationProvider';

<NotificationProvider>
  {/* your app components */}
</NotificationProvider>
```

### Hook

Use the `useNotification` hook to display a notification from any component within the provider:

```tsx
import { useNotification } from 'src/context/notification/useNotification';

const { display } = useNotification();

display({
  title: 'Success!',
  subtitle: 'Your action was successful.',
  caption: 'This message will disappear shortly.',
  kind: 'success',
  timeout: 5000, // milliseconds
  onClose: () => {},
  onCloseButtonClick: () => {},
});
```

## API

### `useNotification()`

Returns an object with:

- `display: (content: NotificationContent) => void` — Shows a toast notification with the given content.

#### `NotificationContent` fields

- `title: string` — The main message of the notification.
- `subtitle?: string` — Additional information (optional).
- `caption?: string` — Caption text, often used for timestamps or extra context (optional).
- `kind: 'error' | 'info' | 'info-square' | 'success' | 'warning' | 'warning-alt' | undefined` — The type of notification.
- `timeout: number` — How long the notification is visible (in milliseconds). Default to 0 if notification should stay until closed.
- `onClose?: () => void` — Called when the notification closes (optional).
- `onCloseButtonClick?: () => void` — Called when the close button is clicked (optional).
- `children?: ReactNode` — Custom content (optional).

## Example

```tsx
import { useNotification } from 'src/context/notification/useNotification';

function SaveButton() {
  const { display } = useNotification();

  const handleClick = () => {
    // ...save logic...
    display({
      title: 'Saved!',
      kind: 'success',
      timeout: 3000,
      onClose: () => {},
      onCloseButtonClick: () => {},
    });
  };

  return <button onClick={handleClick}>Save</button>;
}
```

## When to Use

- To show feedback for user actions (e.g., save, delete, error).
- To display system or network messages.
- To provide non-blocking alerts to users.

---

**See also:**

- [Contexts & Hooks Overview](../../project_structure/contexts-and-hooks.md)
- [Auth Context](./context-auth.md)
- [Layout Context](./context-layout.md)
- [Preference Context](./context-preference.md)
- [Theme Context](./context-theme.md)
