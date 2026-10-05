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
- `guards/withOfflineSupport.tsx` — HOC guard for connectivity-based access control
- `guards/withPersistentRedirect.tsx` — HOC guard that resolves post-login redirect targets
- `redirectStorage.ts` — single `sessionStorage` key (`redirectAfterLogin`) for redirect persistence
- `inTreePaths.ts` — `InTreePath` union type and `navigateInTree` helper; breaks circular-import dependency so guards can navigate to in-tree paths with narrow typing instead of `as any`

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
  /**
   * Optional TanStack Router loader executed before the component mounts.
   * The resolved value is available inside the component via `useLoaderData({ strict: false })`.
   */
  loader?: RouteLoaderFn;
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
  /**
   * When set, wraps the component with withFeatureFlag using the current value
   * of this feature flag. Throws `notFound()` when disabled.
   */
  featureFlag?: keyof FeatureFlags;
};
```

Important fields:

| Field | Purpose |
|---|---|
| `id` | Route label used for page titles and menu labels |
| `component` | Page component; wrap in `<Layout>` for nav shell |
| `loader` | Optional loader executed before mount; resolved data read via `useLoaderData({ strict: false })` |
| `protected` | If `true`, wraps component with `withProtected` |
| `roles` | Optional FAM role requirements, enforced inside `withProtected` |
| `featureFlag` | Optional feature flag key; `applyGuards` wraps the component with `withFeatureFlag`, which throws `notFound()` (NotFoundPage) while the flag is off |
| `isSideMenu` | Controls whether the route appears in the side nav |
| `offlineReady` | Route is accessible in both online and offline states |
| `offlineOnly` | Route is only accessible when offline |
| `guards` | Additional HOC guards applied outermost |

### Guard Composition Order

`applyGuards()` in `routeTree.tsx` composes HOCs onto the route component in this order:

```
component → withFeatureFlag → withOfflineSupport → withProtected → guards[0] → guards[1] → …
```

The first element of the `guards` array is the outermost wrapper (runs first at render time). Built-in `protected` and `offline` behavior always sits inside any custom guards.

### Loader Pattern

Routes can declare an optional `loader` function (type `RouteLoaderFn` from `@tanstack/react-router`). The loader runs before the component mounts and its resolved value is available inside the component via `useLoaderData({ strict: false })`.

**`reportingUnitLoader` — canonical example** (`src/pages/ReportingUnitDetails/loader.ts`):

1. Guards behind the `reporting-unit-details-enabled` feature flag — throws `notFound()` when the flag is off.
2. Parses the dynamic `$ruId` segment as a number — throws `notFound()` for non-numeric values.
3. Calls `queryClient.ensureQueryData()` to pre-fetch and cache the reporting unit in TanStack Query before the component mounts.
4. Converts 404/403 `ApiError` responses to a router-level `notFound()`, which renders the root `notFoundComponent`.
5. Re-throws all other errors to let `defaultErrorComponent` (`GlobalErrorPage`) handle them.

The page component reads the pre-fetched data with:

```tsx
const data = useLoaderData({ strict: false }) as ReportingUnitDto;
```

`strict: false` is required because the component is not the direct route owner in the strongly-typed router.

---

## Route Sets

The registry in `routePaths.tsx` is split into two arrays.

### `ROUTES`

Primary authenticated application pages that drive the left-panel navigation.

| Path | Page | Side menu | Role restriction |
|---|---|---|---|
| `/clients` | My clients | Yes | `VIEWER` or `SUBMITTER` |
| `/search` | Waste search | Yes | Any valid authenticated user |
| `/reporting-units/$ruId` | Reporting Unit Details | No | Any authenticated user (loader enforces `reporting-unit-details-enabled` feature flag; throws 404 when flag is off) |
| `/reporting-units/$ruId/$blockId` | Reporting Unit Block Details | No | `ADMIN` only (`roles: [{ role: Role.ADMIN, clients: [] }]`, IDIR group `WASTE_PLUS_ADMIN`); `featureFlag: reporting-unit-block-details-enabled` — renders NotFoundPage when the flag is off, `/unauthorized` without the role |

All pages are rendered inside the shared `<Layout>` component.

The block details route (issue #1369) is a flat sibling route of `/reporting-units/$ruId` — it appends a second dynamic segment (`$blockId`) directly after `$ruId`, so a block is addressed as a direct child of its reporting unit (mirroring the backend `AttachmentController` mapping `/api/reporting-units/{reportingUnitId}/{blockId}/attachments`). It follows the same safe precedent as `/configuration/district-volume-tables` coexisting with `/$id` and `/upload`: no nested child route, no runtime tree switching. The component reads `ruId` and `blockId` with `useParams({ strict: false })` and fetches data through `useReportingUnitDetailsQuery` instead of a loader. The Reporting Unit Details page renders a blocks list section below its tombstone whose rows will link to this route once the backend blocks endpoint exists (issue #1250). `inTreePaths.ts` already contains `/reporting-units/${number}` as the Back navigation target, so no `inTreePaths.ts` change is needed.

Since 2026-10-05 (issue #1369 follow-up) the entry also declares `roles: [{ role: Role.ADMIN, clients: [] }]` and `featureFlag: 'reporting-unit-block-details-enabled'`, replicating the configuration-route pattern. `applyGuards` wraps the component with `withProtected` (redirect to `/unauthorized` for users without the ADMIN role — the IDIR group `WASTE_PLUS_ADMIN` maps to `ADMIN`) and `withFeatureFlag` (NotFoundPage while the flag is off). The flag's environment matrix lives on [Feature Flags](Feature-Flags).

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
5. Route-level `roles` provided and user lacks them → navigates to `/unauthorized` (no `reason` param; `RoleErrorPage` shows the generic permissions message)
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
    .filter((r) => (isOnline ? !r.offlineOnly : !!(r.offlineReady || r.offlineOnly)))
    .filter(
      (r) =>
        !r.roles?.length || r.roles.some((role) => roles.map((u) => u.role).includes(role.role)),
    )
    .map(({ id, path, icon }) => ({ id, path, icon }));
```

Filtering layers:

1. `isSideMenu: true` — only nav-visible routes pass through
2. Connectivity — when online, hides `offlineOnly` routes; when offline, hides routes that are neither `offlineReady` nor `offlineOnly` (online-only routes are not shown while offline)
3. `roles` — role-restricted routes are excluded unless the user holds at least one matching role

---

## How to Add a New Route

This walkthrough adds a hypothetical **Announcements** page (`/announcements`) visible in the side nav to any authenticated user.

### 1 — Create the page component

```tsx
// src/pages/Announcements/index.tsx
import { Column } from '@carbon/react';
import { type FC } from 'react';

import PageTitle from '@/components/core/PageTitle';

/**
 * Announcements page — displays system-wide notices to authenticated users.
 *
 * @returns The announcements content column.
 */
const AnnouncementsPage: FC = () => (
  <Column lg={16} md={8} sm={4} className="announcements-column__banner">
    <PageTitle
      title="Announcements"
      subtitle="System-wide notices and updates."
    />
    {/* page body goes here */}
  </Column>
);

export default AnnouncementsPage;
```

### 2 — Register the route in `routePaths.tsx`

Add an entry to `ROUTES` (authenticated feature page with side-nav presence).
Import the page component and a Carbon icon at the top of the file.

```tsx
// src/routes/routePaths.tsx — add to the ROUTES array
import { Notification } from '@carbon/icons-react';
import AnnouncementsPage from '@/pages/Announcements';

{
  path: '/announcements',
  id: 'Announcements',       // used for the side-nav label
  icon: Notification,        // Carbon icon shown in the nav
  component: () => (
    <Layout>
      <AnnouncementsPage />
    </Layout>
  ),
  isSideMenu: true,          // appears in the left-panel navigation
  protected: true,           // requires a valid authenticated session
  // omit `roles` to allow any authenticated user
},
```

No changes to `routeTree.tsx` are needed — it reads `ROUTES` and `SYSTEM_ROUTES` automatically.

### 3 — Add a unit test for the page

```tsx
// src/pages/Announcements/index.unit.test.tsx
import { RouterProvider } from '@tanstack/react-router';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

import AnnouncementsPage from './index';

import { createTestRouter } from '@/config/tests/routerTestHelper';
import PageTitleProvider from '@/context/pageTitle/PageTitleProvider';

describe('AnnouncementsPage', () => {
  it('shouldRenderTitleAndSubtitle_whenRendered', async () => {
    render(
      <RouterProvider
        router={createTestRouter(() => (
          <PageTitleProvider>
            <AnnouncementsPage />
          </PageTitleProvider>
        ))}
      />,
    );
    await waitFor(() => {
      expect(screen.getByText('Announcements')).toBeDefined();
      expect(screen.getByText('System-wide notices and updates.')).toBeDefined();
    });
  });
});
```

### 4 — Add a `getMenuEntries` test for the new route

Verify the route appears in the side nav for the expected connectivity and role conditions:

```tsx
// src/routes/routePaths.unit.test.tsx — add inside the describe block
it('shouldIncludeAnnouncementsEntry_whenUserIsAuthenticated', () => {
  const entries = routePaths.getMenuEntries(true, [{ role: Role.VIEWER, clients: [] }]);
  expect(entries.some((e) => e.id === 'Announcements')).toBe(true);
});
```

### Key decisions

| Decision | Guidance |
|---|---|
| `ROUTES` vs `SYSTEM_ROUTES` | Feature pages with optional nav presence → `ROUTES`. Error pages, redirects, auth entry points → `SYSTEM_ROUTES`. |
| `<Layout>` wrapper | Required for any page that needs the shell (header + side nav). Omit for fullscreen or redirect-only routes. |
| `protected: true` | Apply to every page that requires an authenticated session. |
| `roles` field | Omit to allow any authenticated user. Provide an array to restrict to specific FAM roles. |
| `isSideMenu: true` | Only set when the route should appear in the left-panel navigation. Supply an `icon`. |
| Test naming | Follow the `shouldX_whenY` convention throughout. |

---

## How to Add a New Guard

Guards are Higher-Order Components (HOCs) that wrap a route component and enforce a condition before rendering. This walkthrough adds a hypothetical **`withFeatureFlag`** guard that hides a route behind a runtime feature flag.

> **Note:** a real `withFeatureFlag` guard now ships in `src/routes/guards/withFeatureFlag.tsx`. It takes the flag *name*, throws `notFound()` when the flag is off (rendering the NotFoundPage), and is applied automatically by `applyGuards` when a route sets `featureFlag` — no `guards` array wiring needed. The walkthrough below remains the generic pattern for wiring any custom guard manually.

### 1 — Create the guard file

```tsx
// src/routes/guards/withFeatureFlag.tsx
import { useNavigate } from '@tanstack/react-router';
import { useLayoutEffect, type ComponentType } from 'react';

import { navigateInTree } from '@/routes/inTreePaths';

/**
 * HOC guard: renders the wrapped component only when the given feature flag is enabled.
 *
 * Uses `useLayoutEffect` to redirect before the first paint, avoiding a flash of
 * gated content. Redirects to `/search` when the flag is disabled.
 *
 * @param Component - The route component to gate.
 * @param isEnabled - Whether the feature is currently enabled.
 * @returns A HOC that renders the component only when `isEnabled` is `true`.
 */
export function withFeatureFlag<P extends object>(
  Component: ComponentType<P>,
  isEnabled: boolean,
): ComponentType<P> {
  function FeatureFlagGuard(props: P) {
    const navigate = useNavigate();

    useLayoutEffect(() => {
      if (!isEnabled) {
        navigateInTree(navigate, '/search', { replace: true });
      }
    }, [navigate]);
    // `isEnabled` is a stable HOC-level primitive — excluded from deps intentionally.

    if (!isEnabled) return null;

    return <Component {...props} />;
  }

  FeatureFlagGuard.displayName = `withFeatureFlag(${Component.displayName ?? Component.name ?? 'Component'})`;
  return FeatureFlagGuard;
}
```

> **Navigation in guards:** use `navigateInTree` from `src/routes/inTreePaths.ts` for in-tree paths. The raw `navigate` function from `useNavigate()` is untyped in guard files due to a circular import — see [the `inTreePaths.ts` section](#router-bootstrap) for details. For truly external URLs (e.g. `/login`), cast with `as any` and leave an explanatory comment.

### 2 — Wire the guard into a route

Guards supplied in the `guards` array are applied **outermost** — they run first at render time. `withProtected` and `withOfflineSupport` are always inside them.

```tsx
// src/routes/routePaths.tsx
import { withFeatureFlag } from '@/routes/guards/withFeatureFlag';
import { featureFlags } from '@/env';

{
  path: '/beta-dashboard',
  id: 'Beta dashboard',
  component: () => <Layout><BetaDashboardPage /></Layout>,
  isSideMenu: false,
  protected: true,
  guards: [                                           // outermost first
    (C) => withFeatureFlag(C, featureFlags['beta-dashboard-enabled']),
  ],
},
```

Because `RouteGuard` is `<P extends object>(Component: ComponentType<P>) => ComponentType<P>`, guards that need extra arguments must be wrapped in an arrow function as shown above.

### 3 — Add a unit test for the guard

Test the two cases — flag enabled and flag disabled:

```tsx
// src/routes/guards/withFeatureFlag.unit.test.tsx
import { RouterProvider } from '@tanstack/react-router';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import { withFeatureFlag } from './withFeatureFlag';

import { createTestRouter } from '@/config/tests/routerTestHelper';

const GatedPage = () => <div>Beta content</div>;
const GuardedPage = withFeatureFlag(GatedPage, true);
const BlockedPage = withFeatureFlag(GatedPage, false);

describe('withFeatureFlag', () => {
  it('shouldRenderComponent_whenFlagIsEnabled', async () => {
    render(<RouterProvider router={createTestRouter(() => <GuardedPage />)} />);
    await waitFor(() => {
      expect(screen.getByText('Beta content')).toBeDefined();
    });
  });

  it('shouldRenderNull_whenFlagIsDisabled', async () => {
    render(<RouterProvider router={createTestRouter(() => <BlockedPage />)} />);
    await waitFor(() => {
      expect(screen.queryByText('Beta content')).toBeNull();
    });
  });
});
```

### Guard design rules

| Rule | Rationale |
|---|---|
| Always set `displayName` | React DevTools and error boundaries use it to identify the guard layer. |
| Redirect with `useLayoutEffect` + `return null` | Prevents a flash of gated content before the redirect fires. |
| Stable HOC-level primitives → exclude from deps | Booleans/strings destructured at HOC level are outer-scope constants; ESLint's `exhaustive-deps` will flag them as unnecessary if included. |
| Use `navigateInTree` for in-tree paths | Keeps navigation typed without `as any` at the call site. |
| Keep guard files independent | Guards must not import from `routeTree.tsx` or `routePaths.tsx` — doing so creates a circular dependency that breaks the module augmentation type resolution. |
| One concern per guard | Compose multiple concerns by stacking guards in the `guards` array rather than nesting logic inside a single guard. |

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

