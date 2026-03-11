# 🧭 Routing System

React Router is the most widely adopted routing library in the React ecosystem — and for good reason. It provides a **declarative, component-based API** for managing navigation, enabling seamless transitions between views without full page reloads.

## 📦 Installation

To install React Router in your project, run:

```bash
npm install react-router-dom
```

Wrap your root component with `<BrowserRouter>` to enable routing:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

const root = document.getElementById('root');
ReactDOM.createRoot(root).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
```

## Overview

This project uses **React Router v6** to manage client-side navigation. Routes are defined using the `RouteDescription` type, which supports metadata such as access control, menu visibility, and offline readiness. The routing system is dynamic, secure, and responsive to user roles and network status.

Routes are composed in two layers:

- **Core route definitions** (`routePaths.tsx`)
- **Runtime router setup** (`AppRoutes.tsx`)

In addition, dashboard callback handling is centralized in:

- **Post-login redirect resolver** (`DashboardRedirect.tsx`)

## 🗂️ Route Definitions

Routes are declared using the `RouteDescription` type, which extends React Router's `RouteObject` with additional fields:

```ts
type RouteDescription = {
  id: string; // Unique identifier and display name
  path: string;
  element: React.ReactNode;
  icon?: React.ComponentType;
  protected?: boolean;
  isSideMenu: boolean;
  children?: RouteDescription[];
  roles?: string[];
  offlineReady?: boolean;
  offlineOnly?: boolean;
} & RouteObject;
```

### Example: Top-Level Route

```tsx
{
  id: 'Dashboard',
  path: '/dashboard',
  element: <DashboardRedirect />,
  isSideMenu: false,
}
```

In this app, `/dashboard` acts as a redirect orchestration endpoint after OAuth callback rather than a content page.

### Example: Nested Routes with Parameters

```tsx
{
  id: 'Entries',
  path: '/entries',
  icon: ManageProtection,
  element: (
    <Layout>
      <Outlet />
    </Layout>
  ),
  isSideMenu: true,
  protected: true,
  children: [
    {
      id: 'Entry List',
      path: '', // matches /entries
      icon: Table,
      element: <ListEntriesPage />,
      isSideMenu: true,
      protected: true,
    },
    {
      id: 'Entry Details',
      path: ':id', // matches /entries/123
      element: <DetailsPage />,
      isSideMenu: false,
      protected: true,
    },
  ],
}
```

- The parent route uses `<Outlet />` to render its children.
- Child routes use relative paths (`''` for the index, `:id` for parameters).
- Navigating to `/entries` renders the list; `/entries/123` renders details.

## 🔐 Access Control & Filtering

The routing system supports dynamic filtering based on:

- **User roles**
- **Online/offline status**

### Key Functions

- `hasAccess(route, isOnline, roles)`: Determines if a route should be accessible.
- `filterRoutesRecursively(routes, isOnline, roles)`: Recursively filters nested routes.
- `getProtectedRoutes(isOnline, roles)`: Returns all accessible routes for authenticated users.
- `getPublicRoutes()`: Returns routes available to unauthenticated users.
- `getMenuEntries(isOnline, roles)`: Extracts menu items for the side nav, including nested children.

## 🚦 Runtime Routing

The `AppRoutes` component sets up the router using `createBrowserRouter` and wraps it in a `Suspense` boundary for lazy loading:

```tsx
const routesToUse = useMemo(() => {
  if (!isLoggedIn) return getPublicRoutes();
  return getProtectedRoutes(true, user?.roles || []);
}, [isLoggedIn, user?.roles]);

const browserRouter = useMemo(() => createBrowserRouter(routesToUse), [routesToUse]);

return (
  <Suspense fallback={<Loading withOverlay />}>
    <RouterProvider router={browserRouter} />
  </Suspense>
);
```

`AppRoutes` also captures intended URLs for unauthenticated users and persists them for post-login restoration (excluding `/`, `/no-role`, `/unauthorized`, and OAuth callback query URLs on `/dashboard`).

## 🔁 Dashboard Redirect Behavior

`DashboardRedirect.tsx` is responsible for final navigation after callback:

1. Read persisted redirect keys from storage (`redirectAfterLogin` / `returnTo` and fallback keys).
2. If found, clear keys and navigate to the persisted URL.
3. Otherwise, if current query includes OAuth callback params (`code` and `state`), navigate to `/search`.
4. Otherwise, forward to `/search` while preserving non-callback query params.

To avoid dev-time double redirects, navigation is guarded to run once per mount.

## 🔐 Protected Route Integration

`ProtectedRoute.tsx` does more than role checks:

- For unauthenticated access, it captures `pathname + search` into redirect keys.
- Then it redirects to `/login` (replace).
- For authenticated users with no roles, it redirects to `/no-role`.
- For role mismatches, it redirects to `/unauthorized`.

This works together with `AppRoutes` and `DashboardRedirect` to preserve deep links with query params.

## 🧩 How to Add New Routes

1. **Define your route in `ROUTES` (or `SYSTEM_ROUTES` for system pages):**
   - Use a unique `id`.
   - Set the `path` (use parameters like `:id` for dynamic segments).
   - Provide the `element` to render.
   - Optionally set `icon`, `protected`, `isSideMenu`, `roles`, etc.
   - For nested routes, add a `children` array.

2. **For nested routes:**
   - The parent route should use `<Outlet />` in its `element`.
   - Child routes use relative paths.

3. **Access control:**
   - Set `protected: true` and specify `roles` if needed.
   - Use `offlineReady` or `offlineOnly` for offline support.

4. **Menu entries:**
   - Set `isSideMenu: true` to include the route in the side navigation.
   - Nested menu items are supported via the `children` field.

5. **If your route participates in auth callback or redirect workflows:** keep redirect decisions in one place to avoid navigation races. Prefer a dedicated redirect component (like `DashboardRedirect`) over multiple independent `useEffect` navigations.

## � Example: Adding a New Route

```tsx
{
  id: 'Settings',
  path: '/settings',
  element: <SettingsPage />,
  icon: SettingsIcon,
  protected: true,
  isSideMenu: true,
  offlineReady: true,
}
```

For a nested route with parameters:

```tsx
{
  id: 'Profile',
  path: '/profile',
  element: <Layout><Outlet /></Layout>,
  isSideMenu: true,
  protected: true,
  children: [
    {
      id: 'Profile Details',
      path: ':userId',
      element: <ProfileDetailsPage />,
      isSideMenu: false,
      protected: true,
    },
  ],
}
```

## � Notes

- Use `isSideMenu: false` for routes like login or modal-only views.
- The `id` field is used for display and identification (was previously `name`).
- `roles` can be used to filter routes based on user permissions.
- `offlineReady` and `offlineOnly` help tailor the UI for offline-first experiences.
- You can extend `RouteObject` to include loaders, actions, or error boundaries as needed.
- React Router does not automatically preserve deep-link query params through external OAuth redirects; that behavior is implemented in app-level routing components.
