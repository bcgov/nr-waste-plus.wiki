# Authentication and Authorization with FAM (Forest Access Management)

## What is FAM?

FAM (Forests Authorization Management) is an AWS Cognito-based authorization solution for the BC Natural Resource Sector. It provides a modern, standards-based approach to authentication and authorization, replacing legacy systems like WebADE and ADAM. FAM enables business users to define and assign groups and roles, and integrates with OIDC to securely include authorization context in authentication workflows.

## Why use FAM?

FAM was designed to address the limitations of previous authorization systems:

- It offers a business-friendly interface for managing access, unlike Keycloak or legacy tools.
- Authorization data is managed securely and can be accessed via APIs for automation.
- FAM supports the OpenID Connect (OIDC) standard, ensuring that authorization information is included in JWTs and can be used by modern digital products and services.
- Forest clients can manage their own staff access to FSA applications.

## How to configure FAM

To onboard your application with FAM, follow the official onboarding instructions in their [FAM Onboarding](https://github.com/bcgov/nr-forests-access-management/wiki/FAM-Onboarding) documentation

## How to set up authentication

FAM authentication requires you to provide environment variables for your AWS Cognito User Pool and Client ID. You can do this by creating a `.env` file in your project root, or by passing them as environment variables at runtime.

Example `.env` file:

```env
VITE_USER_POOLS_ID=ca-central-1_<USER_POOL_ID>
VITE_USER_POOLS_WEB_CLIENT_ID=<CLIENT_ID>
```

These variables are loaded in the application using the following code (see `src/env.ts`):

```typescript
declare global {
 interface Window {
  config: object;
 }
}

export const env: Record<string, string> = { ...import.meta.env, ...window.config };
```

This allows you to override or supplement environment variables at runtime by setting `window.config` before your app loads.

## Route Guard (Protecting Routes)

To restrict access to certain routes based on authentication or user roles, use the `ProtectedRoute` component. This component checks if a user is authenticated and, optionally, if they have the required roles. If not, it redirects to the login or unauthorized page.

Example usage (see `src/routes/ProtectedRoute.tsx`):

```tsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/auth/useAuth';

export default function ProtectedRoute({
 children,
 roles,
}: {
 children: React.ReactNode;
 roles?: string[];
}) {
 const { user } = useAuth();

 if (!user) return <Navigate to="/login" />;
 if (roles && !roles.some((role) => user.roles?.includes(role))) {
  return <Navigate to="/unauthorized" />;
 }

 return <>{children}</>;
}
```

Wrap any route you want to protect with `ProtectedRoute`, and optionally pass a `roles` array to restrict access to users with specific roles.
