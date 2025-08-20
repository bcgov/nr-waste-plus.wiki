# EmptySection

The `EmptySection` component provides a standardized way to display empty states or placeholders in your UI. It supports optional Carbon icons or pictograms, a title, and a description.

## Props

| Name         | Type                          | Required | Description                                                  |
|--------------|-------------------------------|----------|--------------------------------------------------------------|
| `icon`       | `keyof typeof Icons`          | ❌       | Optional Carbon icon name to display                         |
| `title`      | `string`                      | ✅       | Title text for the empty section                             |
| `description`| `string \| React.ReactNode`   | ✅       | Supporting description text                                  |
| `pictogram`  | `keyof typeof Pictograms`     | ❌       | Optional Carbon pictogram name to display                    |
| `className`  | `string`                      | ❌       | Optional custom class names                                  |
| `whiteLayer` | `boolean`                     | ❌       | If true, applies a white background layer                    |

## Usage

```tsx
import EmptySection from '@/components/ui/EmptySection';

<EmptySection
  icon="WarningFilled"
  title="No Data Available"
  description="Please check back later."
  whiteLayer
/>
```

## Styling

The component uses several scoped classes defined in `index.scss`:

### SCSS Overview

```scss
.empty-section-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 2.375rem 0;
}

.empty-section-icon {
  width: 3rem;
  height: 3rem;
  margin-bottom: 1rem;
  color: var(--[prefix]-border-interactive);
}

.empty-section-white-layer {
  background-color: var(--[prefix]-layer-02);
}

.empty-section-title {
  @include type.type-style('heading-02');
}

.empty-section-subtitle {
  @include type.type-style('body-compact-02');
}
```

### Design Tokens

- Icon color: `--[prefix]-border-interactive`
- Background layer: `--[prefix]-layer-02`
- Typography: Carbon `heading-02` and `body-compact-02`

## Best Practices

- Use for dashboards, tables, or panels with no data.
- Prefer pictograms for more expressive empty states.
- Keep descriptions concise and actionable.
