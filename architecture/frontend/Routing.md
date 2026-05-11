# Routing

This app uses `@tanstack/react-router` v1 to build the route tree at module load time. The routing layer does three things together:

- defines the route registry and side-menu metadata
- applies authentication, role, and online/offline filtering via composable HOC guards
- preserves deep-link redirects through the FAM login flow

The implementation lives in `src/routes`:

- `routePaths.tsx` — canonical route definitions (`ROUTES`, `SYSTEM_ROUTES`), `RouteDescription` type, and `getMenuEntries` helper
- `routeTree.tsx` — router bootstrap: creates the root route, wires the route tree, and exports the typed `router` singleton
- `AppRouter.tsx` — thin component wrapper that mounts `<RouterProvider router={router} />`
- `guards/withProtected.tsx` — HOC guard for authentication and optional role enforcement
- `guards/withPublicOnly.tsx` — HOC guard that redirects authenticated users away from public-only pages
- `guards/withOfflineSupport.tsx` — HOC guard scaffold for connectivity-based access control
- `guards/withPersistentRedirect.tsx` — HOC guard that resolves post-login redirect targets
- `redirectStorage.ts` — single `sessionStorage` key (`redirectAfterLogin`) for redirect persistence

---

## Router Bootstrap

`routeTree.tsx` owns the router lifecycle. The router is created once at module load as a singleton — there is no runtime route tree switching based on auth state. Guards handle all conditional logic at render time instead.

```tsx
const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: NotFoundRedirect,
});

const routeTree = rootRoute.addChildren([
  ...SYSTEM_ROUTES.map(toRoute),
  ...ROUTES.map(toRoute),
]);

export const router = createRouter({
  routeTree,
  defaultPendingComponent: () => <Loading data-testid="loading" withOverlay />,
  defaultErrorComponent: ({ error }) => (
    <Layout>
      <GlobalErrorPage error={error} />
    </Layout>
  ),
});
```

Key design decisions:

- The router is a module-level singleton — no `useMemo`, `useState`, or context involved
- `defaultPendingComponent` provides the loading overlay globally for all routes; no per-route `<Suspense>` needed
- `defaultErrorComponent` renders `GlobalErrorPage` inside `Layout` for every unhandled route-level error
- `notFoundComponent` on the root route silently redirects to `/` instead of rendering a 404 page
- `AppRouter.tsx` is a thin wrapper so the router instance can be imported directly without going through the component tree

### Module Augmentation

`routeTree.tsx` augments the TanStack Router module to enable full type safety for navigation across the entire app:

```ts
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
```

Once registered, `useNavigate`, `Link to`, `useRouterState`, `useSearch`, and all router hooks are fully typed against the actual route tree. No additional type imports are required at call sites.

---

## Route Model

Every route is described by a `RouteDescription` object in `routePaths.tsx`:

```ts
export type RouteDescription = {
  path: string;
  id: string;
  component: ComponentType;
  icon?: ComponentType;
  isSideMenu: boolean;
  /** Wraps component with withProtected (+ optional role check). */
  protected?: boolean;
  roles?: readonly FamRole[];
  /** Wraps component with withOfflineSupport. */
  offlineReady?: boolean;
  offlineOnly?: boolean;
  /**
   * Additional HOC guards applied outermost — run before protected/offline checks.
   * Stack order in array: [outermost, ..., innermost before protected].
   */
  guards?: RouteGuard[];
};
```

Important fields:

| Field | Purpose |
|---|---|
| `id` | Route label used for page titles and menu labels |
| `component` | Page component; wrap in `<Layout>` for nav shell |
| `protected` | If `true`, wraps component with `withProtected` |
| `roles` | Optional FAM role requirements, enforced inside `withProtected` |
| `isSideMenu` | Controls whether the route appears in the side nav |
| `offlineReady` | Route is accessible in both online and offline states |
| `offlineOnly` | Route is only accessible when offline |
| `guards` | Additional HOC guards applied outermost |

### Guard Composition Order

`applyGuards()` in `routeTree.tsx` composes HOCs onto the route component in this order:

```
component → withOfflineSupport → withProtected → guards[0] → guards[1] → …
```

The first element of the `guards` array is the outermost wrapper (runs first at render time). Built-in `protected` and `offline` behavior always sits inside any custom guards.

---

## Route Sets

The registry in `routePaths.tsx` is split into two arrays.

### `ROUTES`

Primary authenticated application pages that drive the left-panel navigation.

| Path | Page | Side menu | Role restriction |
|---|---|---|---|
| `/clients` | My clients | Yes | `VIEWER` or `SUBMITTER` |
| `/search` | Waste search | Yes | Any valid authenticated user |

Both pages are rendered inside the shared `<Layout>` component.

### `SYSTEM_ROUTES`

Infrastructure pages not visible in the nav menu.

| Path | Page | Guard | Behavior |
|---|---|---|---|
| `/` | `LandingPage` | `withPublicOnly` | Redirects authenticated users to `/dashboard` |
| `/dashboard` | *(null component)* | `withPersistentRedirect` | Resolves post-login redirect; never renders content |
| `/no-role` | `NoRolePage` | *(none)* | Shown after login when no business role is assigned |
| `/unauthorized` | `RoleErrorPage` | *(none)* | Shown for role or access-rule violations |

---

## Guards

Guards are Higher-Order Components (HOCs) that wrap a route component to enforce a condition before rendering. They live in `src/routes/guards/`. Every guard follows the same contract:

```ts
export type RouteGuard = <P extends object>(Component: ComponentType<P>) => ComponentType<P>;
```

### `withProtected`

Enforces authentication and optional role requirements.

**Behavior (evaluated in order):**

1. Auth still resolving → renders `<Loading>` overlay
2. No authenticated user → persists current path via `persistRedirectUrl(pathname + searchStr)`, navigates to `/login`
3. User has no assigned business roles → navigates to `/no-role`
4. User fails global access rules in `userAccessValidation.ts` → navigates to `/unauthorized?reason=<CODE>`
5. Route-level `roles` provided and user lacks them → navigates to `/unauthorized`
6. All checks pass → renders the wrapped component

**Usage:** set `protected: true` on a `RouteDescription`. Pass `roles` to add route-level restrictions on top of the shared rules.

### `withPublicOnly`

Redirects authenticated users away from public-only pages (e.g. the landing page) to `/dashboard`.

**Behavior:** while auth is loading, returns `null`. Once logged in, replaces the current URL with `/dashboard`. Unauthenticated users see the wrapped component normally.

**Usage:** include `withPublicOnly` in the `guards` array on a `RouteDescription`.

### `withOfflineSupport`

Controls route access based on network connectivity. Uses `useOfflineMode` (backed by `onlineStatusStore`) which subscribes to the browser `online`/`offline` events and respects the `offline-mode-enabled` feature flag.

**Behavior by option:**

| Option | Behavior |
|---|---|
| `offlineReady: true` | Route is accessible regardless of connectivity; no restriction applied |
| `offlineOnly: true` | Route is only accessible when the device is **offline**; online users are redirected to `/search` via `useLayoutEffect` before the first paint |
| *(neither)* | Guard is a pass-through; component always renders |

**Usage:** set `offlineReady: true` or `offlineOnly: true` on a `RouteDescription`. The guard wrapper is applied automatically by `applyGuards`.

### `withPersistentRedirect`

Resolves post-login navigation for the `/dashboard` entry point after the OAuth callback.

**Resolution order (runs once per mount via a `useRef` guard):**

1. Read persisted redirect target from `redirectStorage`
2. Reject unsafe values (external origin, malformed URL, or pointing back to `/dashboard`)
3. If a safe target exists → clear storage, navigate there
4. Else if query string looks like an OAuth callback (`code` + `state` params) → clear storage, navigate to `/search`
5. Else → navigate to `/search`, preserving any non-OAuth query params

**Usage:** include `withPersistentRedirect` in the `guards` array on a `RouteDescription`.

---

## Redirect Preservation Through Login

`redirectStorage.ts` stores the pre-login URL in a single `sessionStorage` key: `redirectAfterLogin`.

| Function | Purpose |
|---|---|
| `persistRedirectUrl(url)` | Writes to `sessionStorage` |
| `readPersistedRedirect()` | Reads from `sessionStorage`, returns `null` if absent |
| `clearPersistedRedirect()` | Removes the key |

All three functions wrap storage calls in `try/catch` to handle private-browsing quota failures silently.

**Who writes:** `withProtected`, when it redirects an unauthenticated user to `/login`.

**Who reads and clears:** `withPersistentRedirect`, once per mount via a `useRef`-guarded `useEffect`.

---

## Menu Generation and Filtering

`getMenuEntries(isOnline, roles)` derives the side-navigation model from `ROUTES`:

```ts
export const getMenuEntries = (isOnline: boolean, roles: FamRole[]): MenuItem[] =>
  ROUTES.filter((r) => r.isSideMenu)
    .filter((r) => !r.offlineOnly || !isOnline)
    .filter(
      (r) =>
        !r.roles?.length || r.roles.some((role) => roles.map((u) => u.role).includes(role.role)),
    )
    .map(({ id, path, icon }) => ({ id, path, icon }));
```

Filtering layers:

1. `isSideMenu: true` — only nav-visible routes pass through
2. `offlineOnly` — offline-only routes are hidden when the user is online
3. `roles` — role-restricted routes are excluded unless the user holds at least one matching role

---

## How to Add a New Route

1. **Create the page component** in `src/pages/<PageName>/index.tsx`.
2. **Add a `RouteDescription`** entry to the correct array in `routePaths.tsx`:
   - `ROUTES` — authenticated feature pages with optional side-nav presence
   - `SYSTEM_ROUTES` — infrastructure / error / redirect pages
3. **Wrap the component in `<Layout>`** if it needs the shared shell (header + side nav).
4. Set `isSideMenu: true` and supply an `icon` if the route should appear in the side nav.
5. No further wiring needed — `routeTree.tsx` reads both arrays and builds the route tree automatically.

```tsx
// routePaths.tsx — add to ROUTES
{
  path: '/reports',
  id: 'Reports',
  icon: Report,
  component: () => (
    <Layout>
      <ReportsPage />
    </Layout>
  ),
  isSideMenu: true,
  protected: true,
  roles: [{ role: Role.ADMIN, clients: [] }],
},
```

---

## How to Protect a Route

Set `protected: true` on the `RouteDescription`. This wraps the component with `withProtected`, enforcing authentication and (optionally) role-level access.

```tsx
{
  path: '/admin',
  id: 'Admin',
  component: () => <Layout><AdminPage /></Layout>,
  isSideMenu: true,
  protected: true,                           // requires a valid authenticated session
  roles: [{ role: Role.ADMIN, clients: [] }], // + ADMIN role required
},
```

If no `roles` array is provided, any authenticated user with a valid access state can reach the route. If `roles` is supplied, the user must hold at least one of the listed roles.

> Do not put auth logic inside page components. All access enforcement belongs in the guard layer.

---

## How to Mark a Route as Offline Ready

Set `offlineReady: true` (accessible online and offline) or `offlineOnly: true` (accessible only when offline) on the `RouteDescription`. `withOfflineSupport` is applied automatically by `applyGuards`.

```tsx
{
  path: '/offline-cache',
  id: 'Offline cache',
  component: () => <Layout><OfflineCachePage /></Layout>,
  isSideMenu: true,
  protected: true,
  offlineReady: true,  // reachable in both online and offline states
},
```

> Note: `withOfflineSupport` is currently a no-op scaffold. `navigator.onLine` detection and redirect logic is pending implementation.

---

## How to Implement a New Guard

1. Create `src/routes/guards/withMyGuard.tsx`.
2. Export a function matching the `RouteGuard` type — takes `ComponentType<P>` and returns `ComponentType<P>`.
3. Set `displayName` so React DevTools can identify the wrapper layer.
4. Add the guard to the `guards` array on the relevant `RouteDescription` entries.

```tsx
// src/routes/guards/withMyGuard.tsx
import type { ComponentType } from 'react';

export function withMyGuard<P extends object>(Component: ComponentType<P>): ComponentType<P> {
  function MyGuard(props: P) {
    // Guard logic here — use TanStack Router hooks (useNavigate, useRouterState, etc.)
    return <Component {...props} />;
  }

  MyGuard.displayName = `withMyGuard(${Component.displayName ?? Component.name ?? 'Component'})`;
  return MyGuard;
}
```

```tsx
// routePaths.tsx
import { withMyGuard } from '@/routes/guards/withMyGuard';

{
  path: '/feature',
  id: 'Feature',
  component: FeaturePage,
  isSideMenu: false,
  guards: [withMyGuard],  // applied outermost, runs first at render time
},
```

**Guard stacking:** the first element in `guards` is outermost (runs first at render time). `withProtected` and `withOfflineSupport` always sit inside custom guards — the user's auth state is already validated by the time your custom guard receives the render call.

---

## Testing Coverage

Routing behaviors are covered by focused unit tests:

| File | What is tested |
|---|---|
| `routePaths.unit.test.tsx` | `getMenuEntries` visibility — role, connectivity, and `isSideMenu` filtering |
| `guards/withProtected.unit.test.tsx` | Login redirect, no-role redirect, access-rule redirects, route-level role checks |
| `guards/withPublicOnly.unit.test.tsx` | Logged-in redirect to `/dashboard`, loading state pass-through |
| `guards/withPersistentRedirect.unit.test.tsx` | Safe redirect restoration and OAuth callback fallback |

When guard behavior changes, update the corresponding guard test file before updating any higher-level E2E coverage.

