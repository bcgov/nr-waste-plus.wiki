# 🔗 `useSyncFiltersToSearchParams` Hook

## Overview

`useSyncFiltersToSearchParams` is a custom React hook that manages **bidirectional synchronization** between a filter state object and URL search parameters. On component mount, it hydrates the filter state from the current URL search params. As filters change, they are automatically serialized back into the URL, enabling:

- **Persistent filter state** across page reloads
- **Shareable URLs** with active filters pre-populated
- **Browser back/forward navigation** support
- **Scalable filter management** without prop drilling

This hook is ideal for any page with filterable data — search pages, dashboards, list views — where preserving filter state in the URL is desired.

## 🧪 Usage Example

```tsx
import { useState } from 'react';
import useSyncFiltersToSearchParams from '@/hooks/useRefWithSearchParam';

type FilterDto = {
  search: string;
  status: string[];
  district: string[];
  tempSearchValue: string;
};

const FilteredListPage = () => {
  const [filters, setFilters] = useState<FilterDto>({
    search: '',
    status: [],
    district: [],
    tempSearchValue: '',
  });

  // Sync filters with URL, excluding the temporary search field
  useSyncFiltersToSearchParams(filters, setFilters, {
    exclude: ['tempSearchValue'],
    includeEmpty: false,
  });

  return (
    <FilterComponent filters={filters} onChange={setFilters} />
  );
};
```

With this setup, navigating to `?search=hello&status=open,closed` will automatically hydrate the filter state on mount, and any subsequent changes to `filters` will be reflected in the URL.

## 🔍 Implementation Details

- **Hydration**: On first render, the hook reads URL search parameters and merges them into the current filter state. This only happens once (controlled by an internal ref).
- **Sync to URL**: After hydration, any change to the `filters` object triggers an update to the URL search params via `setSearchParams` with `{ replace: true }` to avoid polluting browser history.
- **Serialization Rules**:
  - Arrays are serialized as comma-separated values
  - Objects are serialized as JSON
  - Strings, numbers, and booleans are serialized as-is
  - Empty values (`undefined`, `null`, `''`, `false`, empty arrays) are removed from the URL unless `includeEmpty` is `true`
- **Deserialization Rules**:
  - Values starting with `[` or `{` are parsed as JSON
  - `'true'`/`'false'` strings are converted to booleans
  - Comma-separated values are split into arrays
  - Other values remain as strings
- **Exclusion**: The `exclude` option allows keeping certain filter keys out of the URL (e.g., temporary or local-only values).
- **Cleanup**: The hook relies on React's effect lifecycle and does not add external event listeners.

## 📦 Signature & Options

```ts
function useSyncFiltersToSearchParams<T extends Record<string, unknown>>(
  filters: T,
  setFilters: React.Dispatch<React.SetStateAction<T>>,
  options?: {
    exclude?: (keyof T)[];
    includeEmpty?: boolean;
  }
): void;
```

- **filters**: The current filter state object (must come from `useState`).
- **setFilters**: The React state setter function for filters.
- **options.exclude**: Array of filter keys to exclude from URL syncing.
- **options.includeEmpty**: Whether to include empty/falsy values in URL params (default: `false`).
- **Returns**: Nothing — side-effect only.

## 💡 Why It Matters

Keeping filter state in the URL is a key usability pattern. Users can bookmark, share, or reload a page without losing their active filters. `useSyncFiltersToSearchParams` encapsulates the serialization and hydration logic in a single reusable hook, eliminating boilerplate and ensuring consistency across filterable views.

---

For more hooks and context utilities, see the [contexts-and-hooks documentation](contexts-and-hooks).