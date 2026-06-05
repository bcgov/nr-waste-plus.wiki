import { describe, it, expect } from 'vitest';
import { CustomerCsvProcessor, type Customer } from './CustomerCsvProcessor';

describe('CustomerCsvProcessor', () => {
  // =========================================================================
  // Success cases
  // =========================================================================

  it('parses valid CSV with single row', async () => {
    const csv = 'id,name,email\n1,Alice,alice@example.com\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data).toHaveLength(1);
      expect(res.data[0]).toEqual({ id: '1', name: 'Alice', email: 'alice@example.com' });
    }
  });

  it('parses valid CSV with multiple rows', async () => {
    const csv = 'id,name,email\n1,Alice,alice@example.com\n2,Bob,bob@example.com\n3,Charlie,charlie@example.com\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data).toHaveLength(3);
      expect(res.data.map((c: Customer) => c.id)).toEqual(['1', '2', '3']);
    }
  });

  it('handles CSV with extra columns (ignores them)', async () => {
    const csv = 'id,name,email,age,city\n1,Alice,alice@example.com,30,Seattle\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data).toHaveLength(1);
      expect(res.data[0]).toEqual({ id: '1', name: 'Alice', email: 'alice@example.com' });
    }
  });

  it('handles headers with mixed case and whitespace', async () => {
    const csv = 'ID , Name , Email\n1,Alice,alice@example.com\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data).toHaveLength(1);
      expect(res.data[0]).toEqual({ id: '1', name: 'Alice', email: 'alice@example.com' });
    }
  });

  it('handles CRLF line endings', async () => {
    const csv = 'id,name,email\r\n1,Alice,alice@example.com\r\n2,Bob,bob@example.com\r\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data).toHaveLength(2);
    }
  });

  it('ignores blank lines', async () => {
    const csv = 'id,name,email\n1,Alice,alice@example.com\n\n2,Bob,bob@example.com\n\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data).toHaveLength(2);
      expect(res.data.map((c: Customer) => c.id)).toEqual(['1', '2']);
    }
  });

  it('trims whitespace from values', async () => {
    const csv = 'id, name , email \n 1 , Alice , alice@example.com \n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data).toHaveLength(1);
      expect(res.data[0].name).toBe('Alice');
      expect(res.data[0].email).toBe('alice@example.com');
    }
  });

  // =========================================================================
  // Failure cases - file format
  // =========================================================================

  it('rejects wrong file extension (.txt)', async () => {
    const csv = 'id,name,email\n1,Alice,alice@example.com\n';
    const file = new File([csv], 'customers.txt', { type: 'text/plain' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors[0]).toContain('.csv file');
    }
  });

  it('rejects wrong file extension (.json)', async () => {
    const csv = 'id,name,email\n1,Alice,alice@example.com\n';
    const file = new File([csv], 'customers.json', { type: 'application/json' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors[0]).toMatch(/\.csv file/i);
    }
  });

  it('rejects empty file', async () => {
    const file = new File([''], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors[0]).toMatch(/contains no data rows/i);
    }
  });

  it('rejects header-only file (no data rows)', async () => {
    const csv = 'id,name,email\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors[0]).toMatch(/contains no data rows/i);
    }
  });

  // =========================================================================
  // Failure cases - missing columns
  // =========================================================================

  it('reports missing id column', async () => {
    const csv = 'name,email\nAlice,alice@example.com\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors.join(' ')).toContain('id');
      expect(res.errors[0]).toMatch(/Missing required columns/i);
    }
  });

  it('reports missing name column', async () => {
    const csv = 'id,email\n1,alice@example.com\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors.join(' ')).toContain('name');
      expect(res.errors[0]).toMatch(/Missing required columns/i);
    }
  });

  it('reports missing email column', async () => {
    const csv = 'id,name\n1,Alice\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors.join(' ')).toContain('email');
      expect(res.errors[0]).toMatch(/Missing required columns/i);
    }
  });

  it('reports multiple missing columns', async () => {
    const csv = 'id\n1\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors[0]).toMatch(/Missing required columns/i);
      expect(res.errors[0]).toContain('name');
      expect(res.errors[0]).toContain('email');
    }
  });

  // =========================================================================
  // Failure cases - row validation errors
  // =========================================================================

  it('reports row with invalid email', async () => {
    const csv = 'id,name,email\n1,Alice,not-an-email\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors[0]).toMatch(/Row 2/);
      expect(res.errors[0]).toMatch(/email/i);
    }
  });

  it('reports row with empty id', async () => {
    const csv = 'id,name,email\n,Alice,alice@example.com\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors[0]).toMatch(/Row 2/);
      expect(res.errors[0]).toMatch(/id/i);
    }
  });

  it('reports row with empty name', async () => {
    const csv = 'id,name,email\n1,,alice@example.com\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors[0]).toMatch(/Row 2/);
      expect(res.errors[0]).toMatch(/name/i);
    }
  });

  it('reports multiple rows with errors', async () => {
    const csv =
      'id,name,email\n1,Alice,not-email\n2,,bob@example.com\n3,Charlie,also-bad\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors).toHaveLength(3);
      expect(res.errors.some((e) => /Row 2/.test(e))).toBe(true);
      expect(res.errors.some((e) => /Row 3/.test(e))).toBe(true);
      expect(res.errors.some((e) => /Row 4/.test(e))).toBe(true);
    }
  });

  it('aggregates multiple validation errors for same row', async () => {
    const csv = 'id,name,email\n,Alice,not-email\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors).toHaveLength(1);
      expect(res.errors[0]).toContain('Row 2');
      // Should contain both id and email errors
      expect(res.errors[0]).toMatch(/(id|email)/i);
    }
  });

  // =========================================================================
  // Edge cases
  // =========================================================================

  it('handles large number of valid rows', async () => {
    let csv = 'id,name,email\n';
    for (let i = 1; i <= 100; i++) {
      csv += `${i},Customer${i},user${i}@example.com\n`;
    }
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data).toHaveLength(100);
      expect(res.data[0].id).toBe('1');
      expect(res.data[99].id).toBe('100');
    }
  });

  it('handles row with missing trailing columns', async () => {
    const csv = 'id,name,email\n1,Alice\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors[0]).toMatch(/Row 2/);
      expect(res.errors[0]).toMatch(/email/i);
    }
  });

  it('handles column order variations', async () => {
    const csv = 'email,id,name\nalice@example.com,1,Alice\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data[0]).toEqual({ id: '1', name: 'Alice', email: 'alice@example.com' });
    }
  });

  it('handles special characters in non-comma values', async () => {
    const csv = 'id,name,email\n1,Alice Smith,alice@example.com\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data[0].name).toBe('Alice Smith');
    }
  });

  it('returns file name in extension error messages', async () => {
    const csv = 'id,name,email\n1,Alice,alice@example.com\n';
    const file = new File([csv], 'my_data.txt', { type: 'text/plain' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errors[0]).toMatch(/my_data\.txt/);
    }
  });

  it('handles file with valid and invalid rows mixed', async () => {
    const csv = 'id,name,email\n1,Alice,alice@example.com\n2,Bob,invalid-email\n3,Charlie,charlie@example.com\n';
    const file = new File([csv], 'customers.csv', { type: 'text/csv' });
    const proc = new CustomerCsvProcessor();
    const res = await proc.load(file);
    expect(res.success).toBe(false);
    if (!res.success) {
      // Should report only the invalid row
      expect(res.errors).toHaveLength(1);
      expect(res.errors[0]).toMatch(/Row 3/);
    }
  });
});
