# LayoutSideNav

`LayoutSideNav` is the shell's navigation component. It renders the current menu tree from route configuration, adapts entries to online status and user roles, and adds a provider-specific help link at the bottom of the navigation.

## Rationale

Use `LayoutSideNav` to keep route availability, active-state logic, and help-link behavior centralized instead of duplicating navigation rules across shell or page components.

## Source References

- Source: `frontend/src/components/Layout/LayoutSideNav/index.tsx`
- Tests: `frontend/src/components/Layout/LayoutSideNav/index.unit.test.tsx`

## Props

This component does not accept props.

## Behavior

- Reads `isSideNavExpanded` from `useLayout()` to control Carbon `SideNav` expansion and persistence.
- Reads the current pathname from TanStack Router `useRouterState()`.
- Calls `getMenuEntries(isOnline, user?.roles || [])` to determine visible navigation entries.
- Renders routes without children as `SideNavLink` entries.
- Renders routes with children as `SideNavMenu` groups and composes child paths as `{parentPath}/{childPath}` when a child path exists.
- Always renders a `Need Help?` link that targets `env.VITE_IDIR_HELP` for IDIR users and `env.VITE_BCEID_HELP` for everyone else.

## Examples

### Happy path: shell navigation inside the header

```tsx
import { LayoutSideNav } from '@/components/Layout/LayoutSideNav';

<LayoutSideNav />;
```

### Edge case: child route with an empty path

```tsx
// Parent path: /settings
// Child path: ''
// Resolved child target: /settings
```

The empty-child-path case is covered by the unit tests and is useful for index-like nested routes.

## Dependencies

`LayoutSideNav` depends on:

- `LayoutProvider`
- `AuthProvider`
- `RouterProvider`
- `useOfflineMode()`
- route configuration from `src/routes/routePaths.tsx`
- `env.VITE_IDIR_HELP` and `env.VITE_BCEID_HELP`

## Active-State Rules

- Top-level links are active when `route.path === pathname`.
- Parent menus are active and default-expanded when `pathname.startsWith(route.path)`.
- Child items are active when the composed child path exactly matches `pathname`.

## Known Constraints

- Parent `path` values are expected to be absolute route paths.
- Child `path` values are expected to be path segments; a leading slash would create an incorrect composed path.
- When `user?.idpProvider` is missing, the help link falls back to the BCeID help URL.
- Parent active-state matching uses `startsWith`, so route-path prefixes must remain unambiguous.

## Testing Notes

Current unit coverage verifies:

- default menu and nested menu rendering
- active state for nested routes
- icon rendering
- empty child-path handling
- provider-specific help-link targets

## Change Impact

- `codes/frontend/Components.md` — catalog entry points to this page.
- `codes/frontend/Layout/Layout.md` — parent shell documentation references this nav.
- `codes/frontend/Layout/LayoutHeader.md` — embeds this navigation in the header shell.

## See Also

- [Layout](Layout)
- [LayoutHeader](LayoutHeader)
- [Components](../Components)
