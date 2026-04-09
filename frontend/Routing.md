# Routing

This app uses React Router's data-router APIs from `react-router-dom` to build the route tree at runtime. The routing layer does three things together:

- defines the route registry and side-menu metadata
- applies authentication, role, and online/offline filtering
- preserves deep-link redirects through the FAM login flow

The implementation lives in `src/routes`:

- `routePaths.tsx`: canonical route definitions plus helpers for protected routes, public routes, and side-nav entries
- `AppRoutes.tsx`: router bootstrap, loading state, page-title synchronization, and initial redirect capture
- `ProtectedRoute.tsx`: auth and authorization guard
- `DashboardRedirect.tsx`: post-login redirect resolver for `/dashboard`
- `redirectStorage.ts`: storage helpers for redirect persistence

## Router Bootstrap

`AppRoutes.tsx` is the runtime entry point for routing. It reads auth state from `useAuth()`, chooses the correct route tree, and creates a browser router with `createBrowserRouter()`.

```tsx
const routesToUse = useMemo(() => {
  if (!isLoggedIn) return getPublicRoutes();
  return getProtectedRoutes(true, user?.roles || []);
}, [isLoggedIn, user?.roles]);

const browserRouter = useMemo(
  () => createBrowserRouter(routesToUse),
  [routesToUse],
);

return (
  <Suspense fallback={displayLoading()}>
    <RouterProvider router={browserRouter} />
  </Suspense>
);
```

Notes:

- the app does not wrap the tree in `BrowserRouter`; `RouterProvider` owns the router
- while auth is resolving, `AppRoutes` renders Carbon's `Loading` overlay
- after the route list is built, `AppRoutes` syncs the current route `id` into the page-title context

## Route Model

Routes are described with `RouteDescription`, which extends React Router's `RouteObject` with app-specific metadata:

```ts
export type RouteDescription = {
  id: string;
  path: string;
  element: React.ReactNode;
  icon?: React.ComponentType;
  protected?: boolean;
  isSideMenu: boolean;
  children?: RouteDescription[];
  roles?: FamRole[];
  offlineReady?: boolean;
  offlineOnly?: boolean;
} & RouteObject;
```

Important fields:

- `id`: route label used for page titles and menu labels
- `protected`: marks routes that must be wrapped in `ProtectedRoute`
- `isSideMenu`: controls whether a route can appear in the layout side nav
- `roles`: optional FAM role requirements for that route
- `offlineReady` and `offlineOnly`: connectivity flags used by the filtering helpers

## Route Sets

The registry in `routePaths.tsx` is split into three groups.

### `GLOBAL_ROUTES`

Global routes are appended only to the protected route tree. Today this contains:

- `/no-role`: shown to authenticated users who successfully log in but have no assigned business roles

### `SYSTEM_ROUTES`

System routes handle landing, redirects, unauthorized flows, and not-found behavior.

Current system behavior:

- `*` public route redirects unknown unauthenticated URLs to `/`
- `*` protected route renders the in-app not-found page inside `Layout`
- `/dashboard` resolves post-login redirects through `DashboardRedirect`
- `/unauthorized` exists in both public and protected variants so the error page is reachable in either state
- `/` exists in both public and protected variants:
  - public users see `LandingPage`
  - authenticated users are redirected to `/dashboard`

### `ROUTES`

These are the primary authenticated application pages.

| Path         | Page                 | Side menu | Role restriction                                 |
| ------------ | -------------------- | --------- | ------------------------------------------------ |
| `/dashboard` | Redirect entry point | No        | Authenticated users only                         |
| `/clients`   | My clients           | Yes       | `VIEWER` or `SUBMITTER`                          |
| `/search`    | Waste search         | Yes       | Any authenticated user with a valid access state |

`/clients` and `/search` are rendered inside the shared `Layout` component.

## Public vs Protected Trees

Two helpers expose the route tree based on auth state.

### `getPublicRoutes()`

Returns only non-protected system routes. In practice this means the unauthenticated router includes:

- landing page at `/`
- dashboard redirect entry point at `/dashboard`
- public unauthorized page at `/unauthorized`
- wildcard redirect back to `/`

### `getProtectedRoutes(isOnline, roles)`

Builds the authenticated route tree by:

1. filtering the main `ROUTES` registry by connectivity
2. adding protected system routes except the public landing page
3. appending `GLOBAL_ROUTES`
4. wrapping every protected route in `ProtectedRoute`
5. attaching a shared `errorElement` that renders `GlobalErrorPage` inside `Layout`

This means route protection is applied centrally when the protected tree is built, not inside each route definition.

## Menu Generation and Filtering

`getMenuEntries(isOnline, roles)` derives the side-navigation model from `ROUTES`.

Filtering happens in two layers:

- `filterByOnlineStatus()` respects `offlineReady` and `offlineOnly`
- `hasAccess()` checks `protected`, connectivity, and optional route roles

The current route registry does not yet define nested route children or offline-only pages, but the helpers already support both patterns.

Role-sensitive behavior verified by unit tests:

- `VIEWER` and `SUBMITTER` users see the `My clients` menu entry
- `DISTRICT`, `AREA`, and `ADMIN` users do not see `My clients`

## Redirect Preservation Through Login

The app explicitly persists deep links so users can be returned to the page they originally requested after FAM login.

`redirectStorage.ts` stores the same URL in four keys:

- `redirectAfterLogin`
- `returnTo`
- `redirectAfterLoginFallback`
- `returnToFallback`

The first two keys use `sessionStorage`. The fallback keys use `localStorage`.

### Initial capture in `AppRoutes`

On first render, `AppRoutes` snapshots the current URL and stores it after auth resolves as logged out.

It intentionally skips these paths:

- `/`
- `/no-role`
- `/unauthorized`
- `/dashboard`

That guard prevents the app from restoring users to landing pages, access-error pages, or the OAuth callback entry point.

### Guard capture in `ProtectedRoute`

If a user lands directly on a protected route without a session, `ProtectedRoute` persists `location.pathname + location.search` and redirects to `/login`.

This is the last line of defense for deep-link preservation.

## Protected Route Behavior

`ProtectedRoute.tsx` validates access in this order:

1. no authenticated user: persist redirect and navigate to `/login`
2. authenticated user with no assigned business roles: navigate to `/no-role`
3. authenticated user who violates access rules in `userAccessValidation.ts`: navigate to `/unauthorized?reason=<CODE>`
4. authenticated user missing route-specific role requirements: navigate to `/unauthorized`
5. otherwise render the child route

The shared access validation includes these current rule codes:

- `IDIR_MULTIPLE_ROLES`
- `BCEID_ASSIGNED_ROLES`
- `CONFLICTING_CLIENT_ACCESS_ROLES`
- `CLIENT_ACCESS_REQUIRES_CLIENT`

Provider marker roles such as `IDIR` and `BCeID` are not treated as assigned business roles during validation.

## Dashboard Redirect Resolution

`/dashboard` is a redirect coordinator, not a content page.

`DashboardRedirect.tsx` resolves navigation with this order of precedence:

1. read a persisted redirect target from storage
2. reject unsafe values that are external, malformed, or point back to `/dashboard`
3. if a safe persisted target exists, clear storage and navigate there
4. otherwise, if the query string looks like an OAuth callback (`code` and `state`), clear storage and navigate to `/search`
5. otherwise, clear storage and navigate to `/search` while preserving the current query string

The component uses a ref guard so navigation runs once per mount, which prevents duplicate redirects in development scenarios.

## How to Add or Change a Route

When extending `src/routes`, follow the existing split of responsibilities.

1. Add the route definition in `routePaths.tsx`.
2. Decide whether it belongs in `ROUTES`, `SYSTEM_ROUTES`, or `GLOBAL_ROUTES`.
3. Use `protected: true` for authenticated pages instead of wrapping the element manually.
4. Set `isSideMenu: true` only for pages that should appear in the side nav.
5. Add `roles` only when the page needs additional route-level filtering beyond the shared access rules.
6. If the page must survive offline transitions, use `offlineReady` or `offlineOnly`.
7. If the route changes post-login navigation behavior, keep the redirect logic centralized in `DashboardRedirect.tsx` or `redirectStorage.ts`.
8. Update the unit tests in `src/routes` when changing route availability, redirects, or menu visibility.

Example:

```tsx
{
  path: '/reports',
  id: 'Reports',
  element: (
    <Layout>
      <ReportsPage />
    </Layout>
  ),
  isSideMenu: true,
  protected: true,
  roles: [{ role: Role.ADMIN, clients: [] }],
}
```

## Testing Coverage

The routing folder already has focused unit tests for the most important behaviors:

- `AppRoutes.unit.test.tsx`: loading state, public vs protected tree selection, redirect capture exclusions
- `ProtectedRoute.unit.test.tsx`: login redirect, no-role redirect, access-rule redirects, route-level role checks
- `DashboardRedirect.unit.test.tsx`: safe redirect restoration and callback fallbacks
- `routePaths.unit.test.tsx`: menu-entry visibility and route-tree creation

When route behavior changes, update these tests before changing higher-level E2E coverage.
