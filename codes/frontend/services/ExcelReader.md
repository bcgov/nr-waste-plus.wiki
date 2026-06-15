# ExcelReader Service

> **Type:** Component (Service)
> **Domain:** District Volume Import / Spreadsheet Processing
> **Status:** Complete (Issue #905)
> **Last updated:** 2025-06-15

## Overview

`ExcelReader` is a pure file-reading service that forms **Layer 1** of the 4-layer import pipeline for district waste volume data (part of the **District Average Waste Volume Tables** configuration epic). It reads Excel and CSV files into raw row objects without validation or transformation, decoupling file I/O from downstream mapping and validation logic.

Created per [Issue #905](https://github.com/bcgov/nr-waste-plus/issues/905). The generic processing pipeline that consumes this service was extracted from `SamplePage/` into [`SpreadsheetProcessor`](codes/frontend/services/SpreadsheetProcessor) (see `src/pages/SamplePage/SESSION_HANDOFF.md`).

## Public Interface

### Types (`importResult.ts`)

| Type | Properties | Description |
|------|------------|-------------|
| `RowError` | `row: number`, `column: string`, `message: string` | Single row-level validation failure (1-based row number) |
| `ImportResult<T>` | `validRecords: readonly T[]`, `errors: readonly RowError[]` | Full parse → map → validate pipeline output |

All properties use `readonly` for immutability.

**Shared types (aliased from `importResult.ts`):**
```typescript
export interface RowError {
  readonly row: number;
  readonly column: string;
  readonly message: string;
}

export interface ImportResult<T> {
  readonly validRecords: readonly T[];
  readonly errors: readonly RowError[];
}
```

### Types (`excelReader.ts`)

| Type | Properties | Description |
|------|------------|-------------|
| `MergeRange` | `startRow`, `endRow`, `startCol`, `endCol` (0-based, inclusive) | Merged cell range within a worksheet |
| `RawSheet` | `rows: unknown[][]`, `merges: readonly MergeRange[]` | Raw worksheet contents with merge metadata |
| `ExcelReadError` | Extends `Error`, `name = 'ExcelReadError'` | Typed error for file-level failures |

### Class: `ExcelReader`

No constructor parameters. Stateless service.

#### `read(file, sheetName?): Promise<Record<string, unknown>[]>`
Reads rows as header-keyed plain objects (SheetJS `sheet_to_json`).

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file` | `File` | yes | Browser File from `<input type="file" />` |
| `sheetName` | `string` | no | Worksheet name (default: first sheet) |

**Returns:** `Record<string, unknown>[]` — each row keyed by header column. No type coercion beyond what SheetJS applies (numbers stay numbers).

**Throws:** `ExcelReadError` on corrupt/unreadable file, missing sheet, or empty workbook.

#### `readRaw(file, sheetName?): Promise<unknown[][]>`
Reads rows as arrays of cell values with no header interpretation.

**Use case:** Sheets where data does not start on row 1 (multi-row headers, merged headers). Caller is responsible for interpreting leading rows.

**Options:** `defval: null`, `blankrows: false` — empty cells return `null`, blank rows are omitted.

#### `readRawWithMerges(file, sheetName?): Promise<RawSheet>`
Like `readRaw` but also returns the worksheet's merged cell ranges (`!merges` mapped to `MergeRange[]`).

**Use case:** Multi-row headers where merged cells express group titles spanning sub-columns. `ExcelDataProcessor` / `SpreadsheetProcessor` consumes this to propagate merge values.

#### `listSheets(file): Promise<string[]>`
Returns all worksheet names in the workbook.

**Use case:** Callers that need to introspect workbook structure before processing.

### Class: `ExcelReadError extends Error`

Custom error class for file-level failures. Uses `Object.setPrototypeOf` for proper `instanceof` and stack traces.

```typescript
export class ExcelReadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ExcelReadError';
    Object.setPrototypeOf(this, ExcelReadError.prototype);
  }
}
```

## Design Principles

### Pure Service — No UI Dependencies
- ✗ Does NOT import Zod, React, or Carbon UI libraries
- ✓ Only reads, selects sheet, and returns plain objects
- Enables reuse in non-React contexts (CLI, Node.js, other frameworks)

### Modern Blob API
- Uses `File.arrayBuffer()` instead of `FileReader` event handlers
- Cleaner async/await, simpler error handling

### Internal: `withSheet()` Template Method
A private method that: file → `ArrayBuffer` → `XLSX.read()` → resolve sheet → `convert(sheet)`. Shared by `read`, `readRaw`, and `readRawWithMerges` to centralize file-reading and error-wrapping logic.

Error-handling pattern:
1. `toArrayBuffer` wraps Blob API errors → `ExcelReadError("Failed to read file: <msg>")`
2. `withSheet` wraps SheetJS parse errors → `ExcelReadError("Failed to read file \"<name>\": <msg>")`
3. Nested `ExcelReadError` is re-thrown as-is (no double-wrapping)

## Dependencies

| Dependency | Version | Purpose | License |
|---|---|---|---|
| `xlsx` (SheetJS) | ^0.18+ | Read .xlsx, .xls, .csv into JSON | MIT |

**Only import in `excelReader.ts`:** `import * as XLSX from 'xlsx'`

## Constraints

| Constraint | Detail |
|------------|--------|
| **Supported formats** | `.xlsx`, `.xls`, `.csv` |
| **File size limit** | 500 KB (enforced by UI layer, not this service) |
| **Data type preservation** | SheetJS preserves numeric/boolean types; empty cells → `null` (readRaw) or undefined (read) |
| **Header assumption** | `read()` uses SheetJS default: row 1 = header. For multi-row/merged headers, use `readRaw` or `readRawWithMerges` |
| **Max column range** | `readRaw`/`readRawWithMerges` pads to the sheet's column range |
| **No Zod/React** | Must never import `zod`, `react`, `@carbon/*`, or any UI library |

## Code Location

| File | Path |
|------|------|
| Service | `frontend/src/services/excelReader/excelReader.ts` |
| Types | `frontend/src/services/excelReader/importResult.ts` |
| Tests | `frontend/src/services/excelReader/excelReader.unit.test.ts` |
| Barrel re-export | `frontend/src/services/excelReader/index.ts` |

## Test Coverage

- **673 lines** across 6 `describe` blocks:
  - `ExcelReadError` — 6 tests (name, instanceof, message, stack)
  - `ExcelReader.read()` — 15 tests (header-keyed, empty sheet, sheet selection, CSV, null cells, error wrapping, no-sheets workbook)
  - `ExcelReader.readRaw()` — 8 tests (array output, blank rows skipped, sheet selection, error wrapping)
  - `ExcelReader.readRawWithMerges()` — 9 tests (no merges, merge mapping, multi-row merges, top-left value, error wrapping)
  - `ExcelReader.listSheets()` — 7 tests (sheet names, single sheet, error wrapping, non-Error thrown)

### Edge Cases Covered
- CSV with numeric string parsing
- Empty cells (`''` vs `null`) — no exception
- Blank row skipping (`blankrows: false`)
- Merge range mapping (single, multiple, multi-row)
- Non-Error thrown values (bare string, number) → wrapped as `ExcelReadError`
- Nested `ExcelReadError` not double-wrapped
- Zero-sheet workbook → "No sheets found"
- Sheet names with trailing spaces

## Architecture

### 4-Layer Pipeline

```
Layer 1 — ExcelReader       reads file → raw Record<string, unknown>[]
Layer 2 — Mapper            raw Record[] → typed DTOs (Issue #906–907)
Layer 3 — Zod schema        typed DTOs → validated DTOs + RowError[] (Issue #908)
Layer 4 — ImportResult      { validRecords, errors } consumed by UI (Issue #909)
```

### Role in the Pipeline

| Layer | Purpose | Status | File |
|---|---|---|---|
| **Layer 1: ExcelReader** | Read file → raw Record[] | ✅ Complete | `excelReader.ts` |
| Layer 2: Mapper | Transform Record[] → strongly-typed DTOs | ⏳ | Interior/Coast mappers |
| Layer 3: Validation | Validate DTOs + collect RowError[] | ⏳ | DTO schemas |
| Layer 4: ImportResult | Package results for UI | ✅ Complete | `importResult.ts` |

### Consumers

| Consumer | Location | What it uses |
|----------|----------|-------------|
| **SpreadsheetProcessor** | `src/services/spreadsheetProcessor/` | Wraps `ExcelReader` with multi-row header resolution + optional Zod validation |
| **Interior Mapper** (planned) | `src/services/districtVolumes/interiorMapper.ts` | Receives raw rows → maps to DTOs |
| **Coast Mapper** (planned) | `src/services/districtVolumes/coastMapper.ts` | Receives raw rows → maps to DTOs |
| **Upload Form Page** (planned) | `src/pages/UploadForm/` | Catches `ExcelReadError` for inline file error display |

## Relation to SpreadsheetProcessor

The `SpreadsheetProcessor` (extracted to `src/services/spreadsheetProcessor/` per `SESSION_HANDOFF.md`) wraps `ExcelReader` to:

1. Resolve multi-row/merged headers via `readRawWithMerges`
2. Support column remapping (`columnMap.ts`)
3. Add optional Zod schema validation
4. Produce `ProcessorResult<T>` (extends `ImportResult<T>`)

**Key distinction:** `ExcelReader` is format-level (SheetJS wrapper). `SpreadsheetProcessor` is domain-level (transform, map, validate). Always use `SpreadsheetProcessor` for district volume workflows; use `ExcelReader` directly only when you need raw SheetJS access (e.g., a one-off data inspection tool).

## Usage Examples

### Basic read (no validation)
```typescript
import { ExcelReader, ExcelReadError } from '@/services/excelReader';

const reader = new ExcelReader();
const rawRows = await reader.read(file);
```

### Specific sheet
```typescript
const rows = await reader.read(file, 'Waste Volume Generator ');
// Trailing space in sheet name is handled
```

### Raw array access (multi-row headers)
```typescript
const raw = await reader.readRaw(file, 'Coast');
// raw[0] = ['District', 'Dry Belt m3/ha', null]
// raw[1] = [null, 'Avoidable Sawlog', 'Avoidable Grade 4']
// raw[2] = ['DCC', 2.04, 7.05]
```

### Merge-aware read
```typescript
const { rows, merges } = await reader.readRawWithMerges(file);
// merges: MergeRange[] — top-left cell carries the value
```

### List workbook sheets
```typescript
const names = await reader.listSheets(file);
// ['Interior', 'Coast', 'Data', ...]
```

## References

| Reference | Link |
|-----------|------|
| GitHub Issue | [#905](https://github.com/bcgov/nr-waste-plus/issues/905) |
| Epic | District Average Waste Volume Tables |
| Figma | Frame 8 (file upload), Frame 15 (error inline: "File format does not match") |
| Session Handoff | `src/pages/SamplePage/SESSION_HANDOFF.md` |
| Depends on | FileUploadInput component (Task 3) |
| Unblocks | Interior Mapper (Task 5), Coast Mapper (Task 6), Upload Form (Task 12) |
| Related page | [Components](codes/frontend/Components) |
| Related page | [Frontend Architecture Overview](../architecture/frontend/Frontend-Architecture-Overview) |

