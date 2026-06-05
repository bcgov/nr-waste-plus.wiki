import { z } from 'zod';

import { type FileProcessor, type ProcessorResult } from '../fileProcessor';

// ---------------------------------------------------------------------------
// Domain type
// ---------------------------------------------------------------------------

const customerRowSchema = z.object({
  id: z.string().min(1, 'id is required'),
  name: z.string().min(1, 'name is required'),
  email: z.email({ message: 'email must be a valid email address' }),
});

export type Customer = z.infer<typeof customerRowSchema>;

// ---------------------------------------------------------------------------
// Processor
// ---------------------------------------------------------------------------

/**
 * Parses a CSV file into an array of {@link Customer} objects.
 *
 * Expected CSV format (header row required):
 * ```
 * id,name,email
 * 1,Alice,alice@example.com
 * 2,Bob,bob@example.com
 * ```
 *
 * Validation steps performed inside the processor:
 * 1. Extension must be `.csv`
 * 2. Header row must contain `id`, `name`, and `email` columns
 * 3. Every data row is validated with Zod; row-level errors are collected
 * 4. File must contain at least one valid data row
 *
 * The `FileUploadInput` component never sees any of this logic.
 *
 * @example
 * <FileUploadInput
 *   accept=".csv"
 *   processor={new CustomerCsvProcessor()}
 *   onProcessed={(customers) => setCustomers(customers)}
 * />
 */
export class CustomerCsvProcessor implements FileProcessor<Customer> {
  async load(file: File): Promise<ProcessorResult<Customer>> {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      return {
        success: false,
        errors: [`"${file.name}" must be a .csv file.`],
      };
    }

    const text = await file.text();
    const lines = text.trim().split('\n');

    if (lines.length < 2) {
      return {
        success: false,
        errors: [`"${file.name}" contains no data rows.`],
      };
    }

    const [headerLine, ...dataLines] = lines;
    const headers = headerLine.split(',').map((h) => h.trim().toLowerCase());

    const requiredColumns = ['id', 'name', 'email'] as const;
    const missingColumns = requiredColumns.filter((col) => !headers.includes(col));
    if (missingColumns.length > 0) {
      return {
        success: false,
        errors: [`Missing required columns: ${missingColumns.join(', ')}.`],
      };
    }

    const customers: Customer[] = [];
    const rowErrors: string[] = [];

    for (let i = 0; i < dataLines.length; i++) {
      const line = dataLines[i].trim();
      if (!line) continue;

      const values = line.split(',').map((v) => v.trim());
      const raw = Object.fromEntries(headers.map((header, j) => [header, values[j] ?? '']));

      const result = customerRowSchema.safeParse(raw);
      if (result.success) {
        customers.push(result.data);
      } else {
        const issues = result.error.issues.map((e) => e.message).join('; ');
        rowErrors.push(`Row ${i + 2}: ${issues}`);
      }
    }

    if (rowErrors.length > 0) {
      return { success: false, errors: rowErrors };
    }

    if (customers.length === 0) {
      return { success: false, errors: [`"${file.name}" contains no data rows.`] };
    }

    return { success: true, data: customers };
  }
}
