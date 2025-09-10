# Custom Made Components

Some components where custom made to fit the specific needs of the Waste ++ system and the FDS Team. These components are generic enough to be reused in other contexts and applications. On each component, you will find the component code, any types and utilities required for it to work along with tests written using vitest and react testing library.

## List of components

The Base Components collection provides a set of ready-to-use, well-documented UI components that are ideal for building consistent and robust applications. These components are designed to be easily integrated into your project and follow best practices for usability and accessibility.

Below is a list of the available base components, each with a brief description and a link to its detailed documentation.

### Core

The core components are components that are easy to reuse and adapt for different purposes. They provide essential functionality and can be extended or modified as needed.

| Component | Description |
|-----------|-------------|
| [Empty Section](EmptySection) | Provides a standardized way to display empty states or placeholders in your UI. Supports optional icons, pictograms, a title, and a description. |
| [Page Title](PageTitle) | A standardized header for pages, including a title, optional subtitle, breadcrumbs, and an experimental tag. Helps maintain consistent page layouts and navigation. |
| [Subtitle](Subtitle) | A simple utility for rendering section subtitles or supporting text in a consistent style. Accepts plain text or React nodes. |
| [Tags - Under Construction](UnderConstructionTag) | Displays a tag with a tooltip to indicate that a page or feature is still in development. Useful for marking experimental or incomplete areas. |
| [Tags - Empty value](EmptyValueTag) | Simple component that you use to wrap values that can possible be empty, null or undefined. The default value for when the value is not present is a `-`. |
| [Tags - Date](DateTag) | Displays a user friendly date. Useful for displaying date formatted dates. if the date is null or empty, it will display the provided value, as-is |
| [Tags - Color](ColorTag) | Displays a tag with a tooltip with both the code and the description of the provided value. As the body, it only displays the description. |

### Form

The form components are designed to handle user input, validation and form data in general. They provide a consistent way to create and manage forms throughout the application.

| Component | Description |
|-----------|-------------|
| [ActiveMultiSelect](ActiveMultiSelect) | A custom multi-select input based on Carbon's FilterableMultiSelect. Supports a skeleton loading state and all props from the base component. |
| [Autocomplete Input](AutocompleteInput) | A reusable search field built on Carbon's Search component. Provides a controlled input for search queries with accessibility features. |
| [Search Input](SearchInput) | A generic, debounced autocomplete input built on Carbon's ComboBox. Fetches suggestions asynchronously as the user types, supports custom item extraction, and provides loading/empty states. Ideal for search fields and dynamic dropdowns. |
| [Table](TableResource) | A generic, reusable table for displaying paginated data with optional loading, error, and empty states. Supports custom column rendering and integrates with Carbon's DataTable and Pagination components. |
