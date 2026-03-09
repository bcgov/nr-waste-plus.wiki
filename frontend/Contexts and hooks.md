# 🧠 Contexts & Hooks Overview

Modern React applications thrive on composability and state encapsulation, and this project embraces those principles through a well-structured system of **context providers** and **custom hooks**. These tools allow us to manage global state, share logic across components, and keep our UI reactive and maintainable.

React’s official documentation describes [Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) as “functions that let you ‘hook into’ React state and lifecycle features from function components.” Custom hooks, in particular, allow us to extract reusable logic — such as breakpoint detection or theme toggling — into isolated, testable units. This keeps our components clean and focused on rendering.

Similarly, [Context](https://react.dev/learn/passing-data-deeply-with-context) is described by React as “a way to pass data through the component tree without having to pass props down manually at every level.” In this project, we use context providers to manage layout state, user preferences, and theme configuration. Each provider wraps the application at a high level, exposing values and functions through custom hooks like `useLayout`, `usePreference`, and `useTheme`.

Together, contexts and hooks form the backbone of our app’s interactivity and responsiveness. They allow us to:

- Centralize global state management
- Avoid prop drilling
- Enable dynamic UI behavior (e.g. responsive layouts, theme switching)
- Promote clean separation of concerns

## 📚 Context & Hook Documentation

Each context and hook is documented in its own file. You can explore them here:

- [Auth Context](context-auth)
- [Layout Context](context-layout)
- [Notification Context](context-notification)
- [Page Title Context](context-pagetitle)
- [Preference Context](context-preference)
- [Theme Context](context-theme)
- [Breakpoint Hook](hook-breakpoint)
- [Debounce Hook](hook-debounce)
- [Offline Mode Hook](hook-offlinemode)
- [Outside Click Hook](hook-outsideclick)
- [Sync Filters to Search Params Hook](hook-refwithsearchparam)
- [Sync Preferences to Filters Hook](hook-syncpreferencestofilters)
