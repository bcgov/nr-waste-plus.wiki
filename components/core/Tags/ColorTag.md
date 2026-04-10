# ColorTag

`ColorTag` renders a Carbon `Tag` for code-description values and, when possible, wraps it in a tooltip that shows the full `code - description` pair. It is intended for status-like fields and other values that have both a machine code and a readable label.

The visible tag text is the description only. The code stays in the tooltip.

## Props

| Name          | Type                                            | Required | Description                                                                                                      |
| ------------- | ----------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------- |
| `value`       | `{ code: string; description: string } \| null` | Yes      | Code-description value to render. Null or fully empty values fall back to `N/A / Not Applicable`.                |
| `colorMap`    | `Record<string, CarbonColors>`                  | Yes      | Mapping from `value.code` to Carbon tag color types. Unknown codes fall back to `gray`.                          |
| `showTooltip` | `boolean`                                       | No       | Controls whether the tooltip wrapper is rendered when both code and description are present. Defaults to `true`. |

## Types

`CarbonColors` supports these tag types:

```ts
type CarbonColors =
  | "blue"
  | "green"
  | "gray"
  | "red"
  | "magenta"
  | "purple"
  | "cyan"
  | "teal"
  | "cool-gray"
  | "warm-gray"
  | "high-contrast"
  | "outline"
  | undefined;
```

## Behavior

### Fallback value handling

The component normalizes the incoming `value` before rendering.

It falls back to:

```ts
{ code: 'N/A', description: 'Not Applicable' }
```

when either of these is true:

- `value` is `null`
- both `code` and `description` are empty, missing, or whitespace only

### Display text rules

The visible tag label is derived from `description`:

- if `description` is a single word, it is kept as-is
- if `description` contains multiple words, the component converts it to sentence case by uppercasing the first letter and lowercasing the rest
- if the normalized value still has no usable description, the tag shows `-`

Examples:

- `Alpha` stays `Alpha`
- `UPPERCASE` stays `UPPERCASE`
- `Billing Ready` becomes `Billing ready`

### Tooltip rules

The tooltip label is only created when both `code` and `description` exist after normalization.

- if both exist and `showTooltip` is `true`, the tag is wrapped in a Carbon `Tooltip`
- if either is missing, no tooltip is rendered
- if `showTooltip` is `false`, no tooltip is rendered even when both values exist

Tooltip content uses the original normalized values:

```text
<code> - <description>
```

Examples:

- `C - Charlie Coast`
- `N/A - Not Applicable`

### Color selection

The rendered tag color comes from `colorMap[actualValue.code]`.

- if the code exists in `colorMap`, that mapped Carbon color is used
- if the code is missing from the map, the tag falls back to `gray`

## Usage

```tsx
import ColorTag, { type CarbonColors } from "@/components/core/Tags/ColorTag";

const colorMap: Record<string, CarbonColors> = {
  ON: "green",
  OFF: "red",
  AWAY: "cool-gray",
};

<ColorTag value={status} colorMap={colorMap} />;
<ColorTag
  value={{ code: "ON", description: "User is online" }}
  colorMap={colorMap}
/>;
<ColorTag value={null} colorMap={colorMap} />;
```

### Without tooltip

```tsx
<ColorTag
  value={{ code: "OFF", description: "Service unavailable" }}
  colorMap={{ OFF: "red" }}
  showTooltip={false}
/>
```

## Styling

The component overrides several Carbon tag colors in `index.scss` to align better with the BC Gov theme tokens.

Currently customized classes are:

- `.cds--tag--blue`
- `.cds--tag--green`
- `.cds--tag--gray`
- `.cds--tag--red`
- `.cds--tag--teal`
- `.cds--tag--cyan`

Notable theme behavior:

- `teal` is restyled to use a yellow background with dark text
- `cyan` is restyled as an outlined red treatment
- the `cyan` override changes between themes using `:root[data-carbon-theme='g10']`

## Testing Notes

Unit tests currently cover:

- single-word and multi-word description rendering
- gray fallback when the code is not in `colorMap`
- tooltip presence and absence based on `showTooltip` and available data
- fallback handling for `null`, empty, and missing values
- display of `-` when description is unavailable

## When To Use

- status fields backed by code-description values
- search results and detail views that need a compact colored label
- places where the description should be visible but the raw code should remain available on hover
