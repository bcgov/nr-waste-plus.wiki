import { Button } from '@carbon/react';
import { useForm } from '@tanstack/react-form';
import FileUploadInput from '@/components/Form/FileUploadInput';
import {
  Customer,
  CustomerCsvProcessor,
} from '@/components/Form/FileUploadInput/examples/CustomerCsvProcessor';

// ---------------------------------------------------------------------------
// Form shape
// ---------------------------------------------------------------------------

interface CustomerImportFormValues {
  customers: Customer[];
}

// ---------------------------------------------------------------------------
// Processor instance
//
// Defined outside the component so the reference is stable across renders.
// ---------------------------------------------------------------------------

const customerCsvProcessor = new CustomerCsvProcessor();

// ---------------------------------------------------------------------------
// Form component
// ---------------------------------------------------------------------------

/**
 * Example: integrating `FileUploadInput` with TanStack Form.
 *
 * The form field `customers` is populated by the processor result — the form
 * never receives raw `File` objects or knows about CSV structure.
 *
 * Workflow:
 * 1. User uploads a `.csv` file
 * 2. `FileUploadInput` calls `CustomerCsvProcessor.load(file)`
 * 3. On success → `onProcessed` sets `form.customers`
 * 4. On failure → component shows per-file errors; form field stays empty
 * 5. On submit → TanStack Form validates and calls `onSubmit` with parsed customers
 */
export function CustomerImportForm() {
  const form = useForm<CustomerImportFormValues>({
    defaultValues: {
      customers: [],
    },
    onSubmit: async ({ value }) => {
      // Replace with actual API call, e.g. a TanStack mutation
      // eslint-disable-next-line no-console
      console.log('Submitting customers:', value.customers);
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
    >
      <form.Field
        name="customers"
        validators={{
          onSubmit: ({ value }) =>
            value.length === 0 ? 'Upload at least one customer file.' : undefined,
        }}
      >
        {(field) => (
          <FileUploadInput<Customer>
            accept=".csv"
            processor={customerCsvProcessor}
            onProcessed={(customers) => field.handleChange(customers)}
            externalErrors={
              field.state.meta.errors.length > 0
                ? field.state.meta.errors.map(String)
                : undefined
            }
          />
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.values.customers}>
        {(customers) =>
          customers.length > 0 ? (
            <p style={{ marginTop: '0.5rem' }}>{customers.length} customer(s) ready to import.</p>
          ) : null
        }
      </form.Subscribe>

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button type="submit" disabled={isSubmitting} style={{ marginTop: '1rem' }}>
            {isSubmitting ? 'Importing…' : 'Import customers'}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
