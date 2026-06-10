# ExcelReader Service

## Overview

`ExcelReader` is a pure file-reading service that forms **Layer 1** of the 4-layer import pipeline for district waste volume data. It reads Excel and CSV files into raw row objects without validation or transformation, decoupling file I/O from downstream mapping and validation logic.

## Public Interface

### Class: `ExcelReader`

#### Method: `read(file: File, sheetName?: string): Promise<Record<string, unknown>[]>`

**Parameters:**
- `file` (File): Browser File object from `<input type="file" />`
- `sheetName` (string, optional): Worksheet name to read. If omitted, reads the first sheet.

**Returns:** Promise<Record<string, unknown>[]>
- Array of plain objects with column headers as keys
- Each object represents one row from the spreadsheet
- No parsing, type coercion, or validation applied
- Example: `[{ District: 'Interior', Volume: '123' }, ...]`

**Throws:** `ExcelReadError`
- File cannot be read (corrupted, unsupported format, etc.)
- Requested sheet not found in workbook
- FileReader failures

### Class: `ExcelReadError extends Error`

Custom error class for file-level failures. Extends the built-in `Error` prototype chain correctly for proper `instanceof` checks and stack traces.

**Usage:**
```typescript
try {
  const rows = await excelReader.read(file);
} catch (error) {
  if (error instanceof ExcelReadError) {
    console.error('File read failed:', error.message);
  }
}
```

## Design Principles

### Pure Service — No UI Dependencies

- ✗ Does NOT import Zod, React, or Carbon UI libraries
- ✗ Does NOT validate data
- ✗ Does NOT transform field values
- ✓ Only reads, selects sheet, and returns plain objects

**Why:** Enables reuse in non-React contexts (CLI, Node.js scripts, other frameworks) and keeps the service testable in isolation.

### Modern Blob API

- Uses `File.arrayBuffer()` instead of `FileReader` event handlers
- Simpler error handling, cleaner async/await syntax
- Better browser compatibility (Blob API is well-supported)

## Dependencies

| Dependency | Version | Purpose | License |
|---|---|---|---|
| `xlsx` (SheetJS) | ^0.18+ | Read .xlsx and .csv formats into JSON | MIT |

**Imports in excelReader.ts:**
- `import XLSX from 'xlsx'` — file parsing
- No React, Zod, or UI library imports

## Constraints

**Supported File Formats:**
- `.xlsx` (Excel workbook)
- `.csv` (comma-separated values)

**File Size Limit:** 500 KB (enforced by UI layer, not this service)

**Data Type Preservation:**
- SheetJS preserves numeric cells as numbers (e.g., `Volume: 100`, not `"100"`)
- Empty cells become `undefined`
- Boolean cells are parsed as boolean
- Downstream layers (mapper, validator) handle type coercion and conversion

## Code Location

- **File:** `frontend/src/services/excelReader/excelReader.ts`
- **Companion Types:** `frontend/src/services/excelReader/importResult.ts`
- **Tests:** `frontend/src/services/excelReader/excelReader.unit.test.ts`

## Usage Flow

### Step 1: Instantiate and Read

```typescript
import { ExcelReader, ExcelReadError } from '@/services/excelReader';

const reader = new ExcelReader();

try {
  const fileInput: File = /* from <input type="file" /> */;
  const rawRows = await reader.read(fileInput);
  
  console.log(rawRows);
  // → [
  //     { District: 'Interior', Volume: 123 },
  //     { District: 'Coast', Volume: 456 }
  //   ]
} catch (error) {
  if (error instanceof ExcelReadError) {
    console.error('Failed to read file:', error.message);
  }
}
```

### Step 2: Hand Off to Layer 2 (Mapper)

The raw rows are passed to the mapper layer for transformation into strongly-typed DTOs:

```typescript
const mappedRows = rawRows.map(mapWasteVolumeRow);
// Now type-safe and ready for Layer 3 (Validation)
```

## Test Coverage

- 13 unit tests covering:
  - Valid .xlsx file reading
  - Multiple worksheets (correct sheet selection)
  - Empty worksheets
  - CSV format parsing
  - Null and empty cell handling
  - File read failures and error propagation
  - `ExcelReadError instanceof` type guards

- Coverage: 83.87% line coverage

## Related Layers

| Layer | Purpose | Status |
|---|---|---|
| Layer 1: ExcelReader | Read file → raw Record[] | ✅ Complete |
| Layer 2: Mapper | Transform Record[] → strongly-typed DTOs | ⏳ Issue #906–907 |
| Layer 3: Validation | Validate DTOs + collect RowError[] | ⏳ Issue #908 |
| Layer 4: ImportResult | Package results for UI consumption | ✅ Complete |

**ImportResult Interface** (`importResult.ts`):
```typescript
export interface ImportResult<T> {
  readonly validRecords: readonly T[];
  readonly errors: readonly RowError[];
}

export interface RowError {
  readonly row: number;        // 1-based row number
  readonly column: string;     // Column header name
  readonly message: string;    // Validation error message
}
```

## References

- **Epic:** District Average Waste Volume Tables configuration
- **Figma:** Frame 8 (file upload), Frame 15 (error highlighting)
- **Depends on:** FileUploadInput component
- **Unblocks:** Layer 2 mappers (Issues #906–907), Layer 3 validation (Issue #908), Layer 4 UI integration (Issue #909)
- **Related Pages:** [Frontend Architecture Overview](../Frontend%20Architecture%20Overview.md), [Requests and APIs](../Requests%20and%20APIs.md)

