# ColorTag

The `ColorTag` component displays a tag with a tooltip with both the code and the description of the provided value. As the body, it only displays the description. Useful to display status and other CodeDescriptionDto data formats.

## Props

| Name       | Type                                  | Required | Description                                                     |
|------------|---------------------------------------|----------|-----------------------------------------------------------------|
| `value`    | `{code: string, description: string}` | ✅       | A CodeDescriptionDto containing the information to be displayed |
| `colorMap` | `Record<string,CarbonColors>`         | ✅       | A dictionary of the color mapping for each possible code        |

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
```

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
