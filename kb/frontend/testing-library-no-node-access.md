---
title: "Fix Guide — testing-library/no-node-access"
type: fix-guide
domain: frontend
framework: react
testing: "vitest + @testing-library/react"
lint-rule: "testing-library/no-node-access"
severity: warning
tags: [testing-library, lint, react, vitest]
created: 2026-07-14
---

# Fix Guide — testing-library/no-node-access

## Problem

Using `.closest('form')`, `document.querySelector()`, or other DOM traversal methods directly on elements triggers the `testing-library/no-node-access` lint warning. Testing Library discourages direct Node access in favor of queries.

## Fix

Replace DOM traversal with semantic queries. This requires adding accessible identifiers to the component markup.

### Option A — `getByRole` (preferred)

Add `aria-label` to the target element in the component:

```tsx
// Component (index.tsx)
<form
  aria-label="Create reporting unit"
  onSubmit={handleSubmit}
>
```

Then query by role in the test:

```tsx
const form = screen.getByRole('form', { name: /create reporting unit/i });
```

### Option B — `getByTestId`

Add `data-testid` to the target element in the component:

```tsx
// Component (index.tsx)
<form
  data-testid="create-ru-form"
  onSubmit={handleSubmit}
>
```

Then query by test ID in the test:

```tsx
const form = screen.getByTestId('create-ru-form');
```

### Full Example

```tsx
// Component (index.tsx)
<form
  aria-label="Create reporting unit"
  data-testid="create-ru-form"
  onSubmit={handleSubmit}
>

// Test (index.unit.test.tsx)
// Before
const form = screen.getByTestId('submit-btn').closest('form');

// After
const form = screen.getByRole('form', { name: /create reporting unit/i });
```

### Trigger — `document.querySelector()` with CSS selectors

`document.querySelector()` with ID (`#id`) or class (`.class`) selectors also triggers `testing-library/no-node-access`. Replace with `screen.getByRole()` or `screen.getByTestId()`.

**Before (anti-pattern):**

```tsx
import { render } from '@testing-library/react';

// Multiple tests using document.querySelector
const form = document.querySelector('form');
expect(form).toBeDefined();

const districtField = document.querySelector('#create-ru-district');
const samplingField = document.querySelector('#as-sampling-multi-select');
expect(districtField && samplingField).toBeDefined();

const button = document.querySelector('.create-ru-submit-button');
expect(button).toBeDefined();
```

**After (fixed):**

```tsx
import { render, screen } from '@testing-library/react';

const form = screen.getByRole('form', { name: /create reporting unit/i });
expect(form).toBeTruthy();

const districtField = screen.getByTestId('district-combobox');
const samplingField = screen.getByTestId('sampling-combobox');
expect(districtField).toBeTruthy();
expect(samplingField).toBeTruthy();

const button = screen.getByTestId('create-ru-submit-button');
expect(button).toBeTruthy();
```

Key changes:

1. **Import `screen`** — import `screen` from `@testing-library/react` alongside `render`.
2. **Replace CSS selectors with semantic queries** — use `getByRole` for accessible elements (forms with `aria-label`) and `getByTestId` for elements identified by `data-testid`.
3. **Split compound assertions** — `expect(a && b).toBeDefined()` becomes two separate `expect(a).toBeTruthy()` / `expect(b).toBeTruthy()` calls. Testing one element per assertion improves error messages when something fails.
4. **Use `.toBeTruthy()` not `.toBeInTheDocument()`** — the project uses Vitest, not Jest, so `@testing-library/jest-dom` matchers like `.toBeInTheDocument()` are unavailable. Assert with `.toBeTruthy()` instead.

## Trade-offs

**Pros:**

- Tests reflect how users and assistive technology interact with the UI
- No fragile DOM traversal
- Encourages accessible markup (`aria-label`)

**Cons:**

- Requires modifying the component source to add `aria-label` or `data-testid`
- `getByRole('form')` needs an accessible name — forms without `aria-label` or `aria-labelledby` won't be found
