# PageTitle

`PageTitle` is the shared page-header component used across the app. It renders the visible page title, optional subtitle text, optional breadcrumb navigation, optional adjacent header content, and the page-level under-construction tag.

It also updates the shared page-title context used elsewhere in the layout.

## Props

| Name           | Type               | Required | Description                                                                                            |
| -------------- | ------------------ | -------- | ------------------------------------------------------------------------------------------------------ |
| `title`        | `string`           | Yes      | Visible page heading rendered as the `<h1>`.                                                           |
| `subtitle`     | `string`           | No       | Optional supporting text rendered below the title row through the shared `Subtitle` component.         |
| `experimental` | `boolean`          | No       | When true, renders the page-scoped `UnderConstructionTag`.                                             |
| `children`     | `React.ReactNode`  | No       | Optional content rendered inline beside the title, such as tags, buttons, or summary controls.         |
| `breadCrumbs`  | `BreadCrumbType[]` | No       | Optional breadcrumb list used both for visible navigation and for the shared page-title context value. |

## Types

`BreadCrumbType` is defined as:

```ts
type BreadCrumbType = {
  name: string;
  path: string;
};
```

## Behavior

### Page-title context synchronization

`PageTitle` calls `setPageTitle()` from the page-title context inside an effect.

- when breadcrumbs are present, it joins breadcrumb names with `-` and uses that string as the page-title context value
- when breadcrumbs are absent, it uses `title`
- it sets the title at level `2`

This is separate from the visible `<h1>` and is part of the app-level title management flow.

### Breadcrumb rendering

If `breadCrumbs` is provided and has at least one item, the component renders a Carbon `Breadcrumb` above the title row.

Each breadcrumb item is clickable and calls `navigate(crumb.path)` through React Router.

### Title row composition

The title row renders in this order:

1. the `<h1>` title
2. any `children`
3. the page-level under-construction tag when `experimental` is true

This makes `children` appropriate for small inline controls or status elements that should visually sit beside the page heading.

### Layout wrapper

The component is wrapped in a Carbon `Column` with `sm={4}`, `md={8}`, and `lg={16}` and the class `page-title-col`.

## Usage

### Basic page title

```tsx
import PageTitle from "@/components/core/PageTitle";

<PageTitle title="Dashboard" subtitle="Overview of your data" />;
```

### With breadcrumbs and inline actions

```tsx
import { Button } from "@carbon/react";

import PageTitle from "@/components/core/PageTitle";

<PageTitle
  title="Waste Search"
  subtitle="Browse and refine results"
  breadCrumbs={[
    { name: "Home", path: "/" },
    { name: "Search", path: "/search" },
  ]}
>
  <Button kind="ghost" size="sm">
    Export
  </Button>
</PageTitle>;
```

### With experimental tag

```tsx
<PageTitle title="New Workflow" subtitle="Preview feature" experimental />
```

## Styling

The component styles live in `index.scss`.

Key layout behavior:

- `.page-title-breadcrumb` adds bottom spacing above the title block
- breadcrumb links use `cursor: pointer`
- `.page-title-container` stacks the title row and subtitle with a small vertical gap
- `.title-container` lays out the heading, children, and experimental tag in a row with horizontal spacing
- the `<h1>` uses Carbon `heading-05` typography

## Testing Notes

The unit tests currently cover:

- title and subtitle rendering
- breadcrumb rendering and click safety
- experimental tag rendering
- child content rendering

The tests wrap the component with both `MemoryRouter` and `PageTitleProvider`, which matches the component's runtime dependencies.

## When To Use

- top-level page headers
- pages that need breadcrumb navigation
- pages that must keep the shared page-title context synchronized with the visible heading
- pages that need small inline controls or status indicators next to the title
