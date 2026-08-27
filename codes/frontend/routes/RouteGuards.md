# Route Guards

Route guards are higher-order components that wrap page components in `src/routes/guards/` and enforce conditions before rendering. They are composable, stateless at the HOC level, and applied via `applyGuards()` in `routeTree.tsx`.

Guards live in:

`frontend/src/routes/guards/`

- `withFeatureFlag.tsx`
- `withProtected.tsx`
- `withOfflineSupport.tsx`
- `withPublicOnly.tsx`
- `withPersistentRedirect.tsx`

All guards follow the same contract:

```ts
export type RouteGuard = <P extends object>(Component: ComponentType<P>) => ComponentType<P>;
```

They set `displayName` for React DevTools and use `useLayoutEffect` for redirects to avoid flash of gated content.

## Composition order

`applyGuards()` composes HOCs in this order, outermost to innermost:

```
component → withOfflineSupport → withProtected → guards[0] → guards[1] → …
```

Built-in `protected` and `offline` behaviour always sits inside any custom guards supplied in the `guards` array.

## Guards

### withFeatureFlag

**File:** `frontend/src/routes/guards/withFeatureFlag.tsx`

**Purpose:** Render the wrapped component only when a feature flag is enabled. When disabled, throws a router-level `notFound()` so the route is treated as if it never existed.

**Behavior:**
- Flag undefined → component always renders
- Flag false → throws `notFound()`, which triggers the root `notFoundComponent` `NotFoundRedirect`
  - Authenticated users → `NotFoundPage` ("Content Not Found")
  - Unauthenticated users → redirect to `/`

**API:**

```ts
withFeatureFlag<P>(Component: ComponentType<P>, flagName?: keyof FeatureFlags): ComponentType<P>
```

**Usage:** Used as a guard in `RouteDescription.guards` or inside a loader to pre-gate access.

**Example:**

```tsx
{
  path: '/reporting-units/$ruId',
  component: () => <Layout><ReportingUnitDetailsPage /></Layout>,
  protected: true,
  guards: [(C) => withFeatureFlag(C, 'reporting-unit-details-enabled')],
}
```

### withProtected

**File:** `frontend/src/routes/guards/withProtected.tsx`

**Purpose:** Enforce authentication and optional role requirements.

**Behavior evaluated in order:**
1. Auth resolving → renders Carbon `Loading` overlay
2. No user → persists current path via `persistRedirectUrl`, navigates to `/login`
3. User has no business roles → navigates to `/no-role`
4. Global access rules fail in `userAccessValidation.ts` → navigates to `/unauthorized?reason=<CODE>`
5. Route-level `roles` provided and user lacks them → navigates to `/unauthorized`
6. All checks pass → renders component

Login redirect persists `pathname + searchStr`. The guard skips persisting when `pathname === '/login'` to avoid overwriting the intended URL.

**API:**

```ts
withProtected<P>(Component: ComponentType<P>, roles?: readonly FamRole[]): ComponentType<P>
```

**Usage:** Set `protected: true` on a `RouteDescription`. Provide `roles` for route-level restrictions.

### withPublicOnly

**File:** `frontend/src/routes/guards/withPublicOnly.tsx`

**Purpose:** Redirect authenticated users away from public-only pages such as LandingPage and login.

**Behavior:**
- Auth loading → returns `null` to avoid flash of public content
- Logged in → `useLayoutEffect` navigates to `/dashboard` via `navigateInTree`
- Not logged in → renders wrapped component

**API:**

```ts
withPublicOnly<P>(Component: ComponentType<P>): ComponentType<P>
```

**Usage:** Include in `guards` array on public routes.

### withOfflineSupport

**File:** `frontend/src/routes/guards/withOfflineSupport.tsx`

**Purpose:** Restrict or allow route access based on network connectivity. Uses `useOfflineMode` backed by `onlineStatusStore` and `navigator.onLine`.

**Options:**

```ts
interface OfflineOptions {
  offlineOnly?: boolean;
  offlineReady?: boolean;
}
```

**Behavior:**
- `offlineReady: true` → no restriction, component always renders
- `offlineOnly: true` → renders only when offline; online users are redirected to `/search` via `useLayoutEffect` before first paint
- Neither option → pass-through

**API:**

```ts
withOfflineSupport<P>(Component: ComponentType<P>, options?: OfflineOptions): ComponentType<P>
```

**Usage:** Set `offlineReady` or `offlineOnly` on `RouteDescription`. Wrapper applied automatically by `applyGuards`.

### withPersistentRedirect

**File:** `frontend/src/routes/guards/withPersistentRedirect.tsx`

**Purpose:** Resolve post-login redirect destination for the `/dashboard` entry point after Cognito OAuth callback.

**Resolution order, runs once per mount via `useRef`:**
1. Read persisted redirect from `redirectStorage`
2. Validate and sanitise via `getSafeRedirectTarget` — rejects empty, non-path, external origin, `//` prefixes, and `/dashboard` to prevent loops
3. If safe target exists → clear storage, navigate there
4. Else if URL contains both `code` and `state` → OAuth callback, navigate to `/search`
5. Else → navigate to `/search` preserving non-OAuth query params

Auth must be resolved before redirecting to give SiteMinder time to commit Set-Cookie headers.

**API:**

```ts
withPersistentRedirect<P>(Component: ComponentType<P>): ComponentType<P>
```

**Usage:** Applied to `/dashboard` via `guards` array. Never renders content itself; renders the wrapped component as a shell.

## How guards compose

A typical authenticated feature page:

```ts
{
  path: '/search',
  id: 'Waste search',
  component: () => <Layout><WasteSearchPage /></Layout>,
  isSideMenu: true,
  protected: true,
  offlineReady: true,
}
```

Guard stacking example with feature flag:

```ts
guards: [
  (C) => withFeatureFlag(C, 'beta-dashboard-enabled'),
  (C) => withOfflineSupport(C, { offlineOnly: true }),
]
```

The leftmost guard is outermost and runs first at render time.

## Design rules

- Always set `displayName` for DevTools and error boundaries
- Redirect with `useLayoutEffect` + `return null` to prevent flash
- Exclude stable HOC-level primitives from dependency arrays
- Use `navigateInTree` for in-tree paths; cast to `any` for external URLs like `/login` with an explanatory comment
- Keep guard files independent — never import `routeTree.tsx` or `routePaths.tsx` to avoid circular dependencies
- One concern per guard; compose multiple concerns by stacking

## Related

- [Routing](architecture/frontend/Routing.md) — router bootstrap, route model, menu generation
- `frontend/src/routes/redirectStorage.ts` — sessionStorage key `redirectAfterLogin`
- `frontend/src/routes/inTreePaths.ts` — `InTreePath` union and `navigateInTree` helper
