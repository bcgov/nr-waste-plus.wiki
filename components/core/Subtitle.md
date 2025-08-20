# Subtitle

The `Subtitle` component is a simple utility for rendering section subtitles or supporting text in a consistent style. It wraps content in a styled `<p>` tag and can accept either plain text or React nodes.

## Props

| Name       | Type               | Required | Description                                |
|------------|--------------------|----------|--------------------------------------------|
| `text`     | `string \| ReactNode` | ✅       | The content to display as a subtitle        |
| `className`| `string`           | ❌       | Optional additional class names for styling |

## Usage

```tsx
import Subtitle from '@/components/ui/Subtitle';

<Subtitle text="User Settings" />
<Subtitle text={<strong>Important Note</strong>} className="custom-class" />
```

## Styling

The component uses the `.subtitle-section` class, which applies consistent typography and color based on the BCGov design system.

### SCSS Source

```scss
@use '../../styles/variables' as vars;
@use '@carbon/type';

.subtitle-section {
  @include type.type-style('body-02');
  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  color: var(--#{vars.$bcgov-prefix}-text-secondary);
}
```

### Design Notes

- Typography is based on Carbon's `body-02` style.
- Font size: `14px`
- Line height: `20px`
- Font weight: `400`
- Text color uses the BCGov secondary text token: `--[prefix]-text-secondary`

## Best Practices

- Use `Subtitle` to label sections, form groups, or provide contextual hints.
- Avoid nesting complex elements inside `text` unless necessary.
- Combine with layout components for consistent spacing and alignment.
