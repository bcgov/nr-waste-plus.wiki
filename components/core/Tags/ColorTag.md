# ColorTag

The `ColorTag` component displays a tag with a tooltip with both the code and the description of the provided value. As the body, it only displays the description. Useful to display status and other CodeDescriptionDto data formats.

## Props

| Name       | Type                                        | Required | Description                                                     |
|------------|---------------------------------------------|----------|-----------------------------------------------------------------|
| `value`    | `{code: string, description: string} \| null` | ✅       | A CodeDescriptionDto containing the information to be displayed. If null, defaults to `{code: 'N/A', description: 'Not Applicable'}` |
| `colorMap` | `Record<string,CarbonColors>`               | ✅       | A dictionary of the color mapping for each possible code        |

## Usage

```tsx
import ColorTag, { type CarbonColors } from '@/components/core/Tags/ColorTag';

const colorMapping: Record<String, CarbonColors> = {
  "ON": "green",
  "OFF": "red",
  "AWAY": "cool-gray"
};

<ColorTag value={status} colorMap={colorMapping} />
<ColorTag value={({code: "ON", description: "User is online"})} colorMap={colorMapping} />
<ColorTag value={null} colorMap={colorMapping} /> {/* Displays "Not Applicable" with tooltip "N/A - Not Applicable" */}
```

## Behavior

The component handles different value scenarios:

- **`value` is `null`**: Defaults to `{code: 'N/A', description: 'Not Applicable'}`. Displays "Not Applicable" as the tag text with a tooltip showing "N/A - Not Applicable".
- **`value` is not null but both `code` and `description` are null/empty**: Defaults to `{code: 'N/A', description: 'Not Applicable'}`. Displays "Not Applicable" as the tag text with a tooltip showing "N/A - Not Applicable".
- **`value` has description but no code**: Displays the description as the tag text with no tooltip.
- **`value` has both code and description**: Displays the description as the tag text with a tooltip showing "code - description".

## Note

The colors are restricted to the existing carbon component Tag available colors. They are listed in the code as:

- blue
- green
- gray
- red
- magenta
- purple
- cyan
- teal
- cool-gray
- warm-gray
- high-contrast
- outline
- undefined


## BCGov Color Schema

In order avoid confusion, some of the colour were changed to acomodate more distinct hues. Here's the description for each change:

### Different hues, same spectrum

Some colour had just a small change, usually just the hue for background and text colour. We are going to group them together here:

- Blue: 
  - Background: from D0E2FF to colors.$blue-60 (0073E6)
  - Text: from 0043CE to colors.$white (FFFFFF)
- Green:
  - Background: from A7F0BA to colors.$green-60 (007B00)
  - Text: from 0E6027 to colors.$white (FFFFFF)
- Gray:
  - Background: from E0E0E0 to colors.$gray-40 (ACACAE)
  - Text: from 161616 to colors.$gray-100 (131315)
- Red:
  - Background: from FFD7D9 to colors.$red-60 (E72000)
  - Text: from A2191F to colors.$white (FFFFFF)


### Replacing colors

Some other tags had their colors completely replaced. This is to avoid colours that are too similar to others. After the above changes, this issue is mostly solved, but as we needed more options, we decided to replace those similar ones with new ones.

- Teal: Got replaced by yellow
  - Background: from 9EF0F0 to colors.$yellow-60 ()
  - Text: from 005D5D to vars.$black ()
- Cyan: Got replaced by outline red
  - Background: from BAE6FF to var(--cds-background);
  - Text: from 00539A to colors.$red-40 (FF6D4E) on light mode / colors.$red-60 (E72000) on dark mode
  - Outline: 1px solid colors.$red-40 (FF6D4E) on light mode / colors.$red-60 (E72000) on dark mode with -1px offset
