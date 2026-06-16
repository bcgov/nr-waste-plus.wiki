# 🔗 `useSyncFiltersToSearchParams` Hook

## Overview

`useSyncFiltersToSearchParams` is a custom React hook that manages **bidirectional synchronization** between a filter state object and URL search parameters. On component mount, it hydrates the filter state from the current URL search params. As filters change, they are automatically serialized back into the URL, enabling:

- **Persistent filter state** across page reloads
- **Shareable URLs** with active filters pre-populated
- **Deterministic URL syncing** without adding extra history entries
- **Scalable filter management** without prop drilling

This hook is ideal for any page with filterable data — search pages, dashboards, list views — where preserving filter state in the URL is desired.

## 🧪 Usage Example

```tsx
import { useState } from 'react';
import useSyncFiltersToSearchParams from '@/hooks/useSyncFiltersToSearchParams';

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

### Custom Transforms

When a filter's in-memory shape differs from what should appear in the URL, use `options.transforms`.

#### Transform Design Checklist

For each transform, define these two rules clearly:

1. **State → URL** (`toSearchParam`): keep URL values compact and stable (usually strings/codes).
2. **URL → State** (`fromSearchParam`): rebuild the in-memory shape your UI expects.

Good transform functions are:

- **Deterministic** (same input always produces same output)
- **Null-safe** (handle `undefined`, empty strings, and invalid shapes)
- **Symmetric enough** for your use case (the output of `toSearchParam` should be readable by `fromSearchParam`)

```tsx
type UserOption = {
  code: string;
  description: string;
};

type FilterDto = {
  users: UserOption[];
};

const [filters, setFilters] = useState<FilterDto>({
  users: [],
});

useSyncFiltersToSearchParams(filters, setFilters, {
  transforms: {
    users: {
      toSearchParam: (value) => value.map((item) => item.code),
      fromSearchParam: (value) =>
        Array.isArray(value)
          ? value.map((code) => ({
              code: String(code),
              description: String(code),
            }))
          : [],
    },
  },
});
```

With this configuration, `users` remains `UserOption[]` in React state, while the URL stores a simple comma-separated list such as `?users=A01,B02`.

#### More Transform Recipes

##### 1) `CodeDescriptionDto[]` as compact codes in URL

Useful for filters like `clientNumbers`, where UI needs `{ code, description }[]` but URL should carry only codes.

```tsx
type CodeDescriptionDto = {
  code: string;
  description: string;
};

transforms: {
  clientNumbers: {
    toSearchParam: (value: CodeDescriptionDto[] | undefined) =>
      value?.map((item) => item.code) ?? [],
    fromSearchParam: (value: unknown): CodeDescriptionDto[] => {
      if (value === undefined) return [];
      if (typeof value === 'string') {
        return value
          .split(',')
          .map((code) => code.trim())
          .filter(Boolean)
          .map((code) => ({ code, description: code }));
      }
      return Array.isArray(value)
        ? value.map((code) => {
            const str = String(code).trim();
            return { code: str, description: str };
          })
        : [];
    },
  },
}
```

##### 2) Date range object as readable URL params

Useful when state keeps an object but URL should stay simple and shareable.

```tsx
type DateRange = { start?: string; end?: string };

transforms: {
  dateRange: {
    toSearchParam: (value: DateRange | undefined) => value ?? {},
    fromSearchParam: (value: unknown, currentValue?: DateRange): DateRange => {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        const obj = value as Partial<DateRange>;
        return {
          start: obj.start ?? currentValue?.start,
          end: obj.end ?? currentValue?.end,
        };
      }
      return currentValue ?? {};
    },
  },
}
```

##### 3) Defensive transform that preserves current state on invalid URL values

Use `currentValue` when malformed URLs should not wipe user state.

```tsx
transforms: {
  status: {
    toSearchParam: (value: string[] | undefined) => value ?? [],
    fromSearchParam: (value: unknown, currentValue?: string[]) => {
      if (Array.isArray(value)) return value.map(String);
      if (typeof value === 'string') return value.split(',').map((item) => item.trim());
      return currentValue ?? [];
    },
  },
}
```

#### Common Pitfalls

- Returning non-serializable values (functions, class instances) from `toSearchParam`
- Assuming URL values are always arrays; in practice they may arrive as strings
- Not trimming/sanitizing comma-separated values
- Returning `undefined` from `fromSearchParam` when your UI expects arrays/objects

Important behavior notes:

- Hydration happens only once on initial mount.
- Later URL changes (including browser back/forward navigation) do not trigger re-hydration in this hook.
- URL updates are written with `{ replace: true }`, so filter changes replace the current history entry instead of pushing new ones.

## 🔍 Implementation Details

- **Hydration**: On first render, the hook reads URL search parameters and merges them into the current filter state. This only happens once (controlled by an internal ref).
- **Sync to URL**: After hydration, any change to the `filters` object triggers an update to the URL search params via `setSearchParams` with `{ replace: true }` to avoid polluting browser history.
- **Transforms**: `options.transforms` allows per-key conversion between the in-memory filter value and the URL-safe value used during serialization and hydration.
- **Serialization Rules**:
  - Arrays are serialized as comma-separated values
  - Objects are serialized as JSON
  - Strings, numbers, and booleans are serialized as-is
  - Transformed values are serialized after `toSearchParam` runs
  - Empty values (`undefined`, `null`, `''`, `false`, empty arrays) are removed from the URL unless `includeEmpty` is `true`
- **Deserialization Rules**:
  - Values are first parsed using the current filter value as the expected type when available
  - Values starting with `[` or `{` are parsed as JSON
  - Boolean defaults convert `'true'` and `'false'` into booleans
  - Number defaults parse numeric strings into numbers
  - Array defaults parse JSON arrays or comma-separated values into arrays
  - Without an expected array type, some comma-separated values may still be treated as arrays using the hook's fallback heuristic
  - Per-key `fromSearchParam` transforms run after the base parsing step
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
    transforms?: Partial<{
      [K in keyof T]: {
        toSearchParam?: (value: T[K]) => unknown;
        fromSearchParam?: (value: unknown, currentValue?: T[K]) => T[K];
      };
    }>;
  }
): void;
```

- **filters**: The current filter state object (must come from `useState`).
- **setFilters**: The React state setter function for filters.
- **options.exclude**: Array of filter keys to exclude from URL syncing.
- **options.includeEmpty**: Whether to include empty/falsy values in URL params (default: `false`).
- **options.transforms**: Optional per-key converters for mapping between the React-state shape and the URL shape.
- **Returns**: Nothing — side-effect only.

## 💡 Why It Matters

Keeping filter state in the URL is a key usability pattern. Users can bookmark, share, or reload a page without losing their active filters. `useSyncFiltersToSearchParams` encapsulates the serialization and hydration logic in a single reusable hook, eliminating boilerplate and ensuring consistency across filterable views.

---

For more hooks and context utilities, see the [[../../../architecture/frontend/Contexts-and-hooks|contexts-and-hooks documentation]].
