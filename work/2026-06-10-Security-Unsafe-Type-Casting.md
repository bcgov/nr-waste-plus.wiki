# Security: Unsafe Type Casting of API Response

**Category:** Security - Type Safety
**Effort:** Low
**Priority:** Low
**Component:** `frontend/src/components/waste/WasteSearch/WasteSearchFiltersAdvanced/AdvancedFilterClientInput/index.tsx`

---

## Description

The `onSelect` handler performs an unsafe type cast from `rawData` to `CodeDescriptionDto`:

```tsx
onSelect={(rawData) => {
  const data = rawData ? [rawData as CodeDescriptionDto] : [];
  onClientChange({ selectedItems: data });
}}
```

This bypasses TypeScript's runtime type checking. If the API returns malformed data that doesn't match the `CodeDescriptionDto` structure, this could lead to:
- Runtime errors when accessing properties like `code` or `description`
- Unexpected behavior if the object has different properties than expected
- Type confusion bugs that are hard to debug

---

## Suggested Fix

### Option 1: Runtime Type Validation (Recommended)
```tsx
import type { CodeDescriptionDto } from '@/services/types';

// Add a type guard function
function isCodeDescriptionDto(obj: unknown): obj is CodeDescriptionDto {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'code' in obj &&
    typeof (obj as CodeDescriptionDto).code === 'string' &&
    'description' in obj &&
    typeof (obj as CodeDescriptionDto).description === 'string'
  );
}

// In the component:
onSelect={(rawData) => {
  const data = rawData && isCodeDescriptionDto(rawData) ? [rawData] : [];
  onClientChange({ selectedItems: data });
}}
```

### Option 2: Use a Validation Library
```tsx
// Using zod for runtime validation
import { z } from 'zod';

const codeDescriptionSchema = z.object({
  code: z.string(),
  description: z.string(),
});

type CodeDescriptionDto = z.infer<typeof codeDescriptionSchema>;

// In the component:
onSelect={(rawData) => {
  const result = codeDescriptionSchema.safeParse(rawData);
  const data = result.success ? [result.data] : [];
  onClientChange({ selectedItems: data });
}}
```

### Option 3: Validate in the Utility Function
Move the type checking into `forestClientAutocompleteResult2CodeDescription` to ensure all data from the API is validated.

---

## Related Files
- `frontend/src/components/waste/WasteSearch/WasteSearchFiltersAdvanced/AdvancedFilterClientInput/index.tsx`
- `frontend/src/services/types.ts` (check `CodeDescriptionDto` definition)
- `frontend/src/services/utils.ts` (check `forestClientAutocompleteResult2CodeDescription`)

## Dependencies
- Option 2 requires adding `zod`: `npm install zod`

## Testing
- Test with `null`, `undefined`, and objects with missing/wrong properties
- Verify that invalid data doesn't cause runtime errors
- Confirm that valid data works as expected
