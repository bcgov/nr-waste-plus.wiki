---
type: Component
title: Route Guards
description: Composable HOC route guards for authentication, feature flags, offline support, public-only routing, and post-login redirect
tags: [routing, tanstack-router, hoc, authentication, feature-flags, offline]
timestamp: 2026-08-26T00:00:00Z
---

## Overview

Route guards in `frontend/src/routes/guards/` enforce conditions before a page renders. Each guard is a Higher-Order Component with the contract `<P>(Component: ComponentType<P>) => ComponentType<P>`. Guards are applied via `applyGuards()` in `routeTree.tsx` and composed outermost-to-innermost.

## Components

### withFeatureFlag
Renders component only when a feature flag is enabled. When disabled, throws `notFound()` to trigger root `notFoundComponent`. Location: `frontend/src/routes/guards/withFeatureFlag.tsx`.

### withProtected
Enforces authentication and optional FAM role requirements. Persists pre-login URL, redirects to `/login`, `/no-role`, or `/unauthorized`. Location: `frontend/src/routes/guards/withProtected.tsx`.

### withPublicOnly
Redirects authenticated users away from public pages to `/dashboard`. Returns null during auth loading. Location: `frontend/src/routes/guards/withPublicOnly.tsx`.

### withOfflineSupport
Controls access based on connectivity via `useOfflineMode`. Supports `offlineReady` and `offlineOnly` options. Location: `frontend/src/routes/guards/withOfflineSupport.tsx`.

### withPersistentRedirect
Resolves post-login navigation for `/dashboard`. Reads and clears persisted redirect from `redirectStorage`, validates safety, falls back to `/search` on OAuth callback. Location: `frontend/src/routes/guards/withPersistentRedirect.tsx`.

## Composition

Built-in order: `component → withOfflineSupport → withProtected → custom guards[]`. Custom guards in `RouteDescription.guards` are applied outermost first.

## Citations

- Source: [`frontend/src/routes/guards/`](https://github.com/bcgov/nr-waste-plus/tree/main/frontend/src/routes/guards)
- Wiki: [`Route Guards`](codes/frontend/routes/RouteGuards.md)
- Architecture: [`Routing`](architecture/frontend/Routing.md)
