# Frontend Project Structure

This project is organized around a modular and scalable architecture that leverages IBM's Carbon Design System for layout and styling. The core layout includes a responsive side navigation, a global header with profile capabilities, a theme toggle, and an initial blank dashboard page. These components are encapsulated within a dedicated `Layout` module under `src/components`, promoting reusability and separation of concerns. The layout is designed to be flexible and adaptive, supporting both light and dark themes and responsive breakpoints.

To manage application state and user preferences, the project introduces a structured `context` layer with three primary providers: `LayoutProvider`, `PreferenceProvider`, and `ThemeProvider`. These contexts handle layout behavior, user preferences (such as UI density or language), and theme management respectively. Additionally, a custom hook `useBreakpoint` is included to detect Carbon-defined breakpoints, enabling responsive logic throughout the application. This structure ensures a clean separation between UI components, global state, and utility logic, making the project easy to maintain and extend.

## 🧭 Application Flow Diagram

```plaintext
main.tsx
  └── StrictMode
      └── PreferenceProvider
          └── ThemeProvider
              └── App.tsx
                  └── Layout
                      ├── LayoutHeader
                      ├── LayoutSideNav
                      ├── ThemeToggle
                      └── HeaderPanelProfile
                  └── DashboardPage
```

This diagram illustrates the top-down rendering flow. The app initializes in `main.tsx`, wrapping the root component with context providers for preferences and theme. The `App.tsx` component then loads the main layout and dashboard content, ensuring that global state and theming are available throughout the UI.

## 📁 Key File Descriptions

- **`main.tsx`**  
  Entry point of the application. It sets up the React root and wraps the app in `StrictMode` along with `PreferenceProvider` and `ThemeProvider`, ensuring global state and theme context are available from the start.

- **`App.tsx`**  
  The root component of the application. It delegates rendering to `AppRoutes`, which dynamically loads and displays pages based on route definitions and access control. This keeps the app entry point clean and focused solely on routing logic.
  
- **`Layout` (in `components/Layout`)**  
  The structural backbone of the UI. It includes:
  - `LayoutHeader` and `LayoutSideNav` for navigation
  - `ThemeToggle` for switching themes
  - `HeaderPanelProfile` for user profile interactions
  - `AvatarImage` for rendering user avatars

- **`DashboardPage`**  
  The initial landing page. Currently a blank canvas, it's designed to be the main workspace for future dashboard features.

- **`PreferenceProvider`**  
  Manages user preferences such as language, UI density, or other customizable settings.

- **`ThemeProvider`**  
  Controls theme switching logic and provides theme context to all components.

## 🧱 Layout Composition

The layout is built using Carbon’s responsive grid and header components, wrapped in a custom `LayoutProvider` to manage UI state like side navigation toggling. The `Layout` component acts as the structural shell of the app, rendering a global header and a grid-based content area.

The `LayoutHeader` component defines the top navigation bar using Carbon’s `Header`, `HeaderMenuButton`, and `HeaderName`. It integrates several subcomponents:

- `LayoutHeaderGlobalBar`: Contains global actions like theme switching or notifications.
- `LayoutHeaderPanel`: Displays user profile content.
- `LayoutSideNav`: A collapsible side navigation menu, now dynamically populated using the route configuration. It pulls entries from the routing system based on access control and online status, ensuring that navigation reflects the current user context.
- `HeaderMenuButton`: Toggles the side nav state using context.

This dynamic routing integration ensures that navigation is always in sync with the app’s access logic, roles, and offline capabilities — eliminating the need for static menu definitions and improving maintainability.
