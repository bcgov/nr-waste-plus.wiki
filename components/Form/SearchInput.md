# 🔍 `SearchInput` Component

## Overview

`SearchInput` is a reusable, controlled search field built on Carbon's `Search` component. It wraps common search input behavior — typing, clearing, blurring, and pressing Enter — into a single component with a clean callback-based API.

Key behaviors:

- **Controlled input**: The parent manages the value via `value` and `onChange`.
- **Enter to search**: Pressing Enter blurs the input and optionally triggers an `onSearch` callback.
- **Clear support**: The built-in Carbon clear button resets the value via `onChange('')`.
- **Blur sync**: The current value is emitted on blur, ensuring the parent always has the latest input.

## 🧪 Usage Example

```tsx
import { useState } from 'react';
import SearchInput from '@/components/Form/SearchInput';

const UserSearch = () => {
  const [search, setSearch] = useState('');

  const handleSearch = () => {
    // Trigger API call or filter logic
  };

  return (
    <SearchInput
      id="search-users"
      label="Search users"
      placeholder="Type a name..."
      value={search}
      onChange={setSearch}
      onSearch={handleSearch}
    />
  );
};
```

## 📦 Props

| Name          | Type                       | Required | Description                                                    |
|---------------|----------------------------|----------|----------------------------------------------------------------|
| `id`          | `string`                   | ✅       | Unique identifier for the search input (used as `data-testid`) |
| `label`       | `string`                   | ✅       | Accessible label for the search input (`labelText`)            |
| `placeholder` | `string`                   | ✅       | Placeholder text shown in the input field                      |
| `value`       | `string`                   | ✅       | The current controlled value of the search input               |
| `onChange`    | `(value: string) => void`  | ✅       | Callback fired on input change, blur, and clear                |
| `onSearch`    | `() => void`               | ❌       | Optional callback fired when the user presses Enter            |

## 🔍 Implementation Details

- **Carbon `Search`**: Renders a Carbon `Search` component with `size="md"` and `role="searchbox"`.
- **Accessibility**: Uses `aria-label` set to the placeholder, and provides a `closeButtonLabelText` for the clear button.
- **Enter Key**: On `keydown` Enter, the input is blurred (which triggers `onChange` via `onBlur`) and `onSearch` is called if provided. This ensures a single consistent value emission.
- **Clear Button**: Calls `onChange('')` to reset the value, leveraging Carbon's built-in clear icon.

## 💡 When to Use

- As a standard search field in list/filter pages.
- When you need a controlled search input that syncs with parent state on every keystroke.
- When Enter should trigger a distinct search action (e.g., API call) separate from the ongoing `onChange` updates.

---

For more form components, see the [Form components documentation](../Form).
