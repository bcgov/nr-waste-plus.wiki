# Frontend Refactors

This section documents frontend refactor work: why it was needed, what changed, and how the changes improve maintainability, readability, and long-term stability.

## What is a code refactor?

Code refactoring is the process of improving the internal structure of existing code **without changing its expected behavior**.

Typical refactor goals include:

- reducing duplicated logic
- improving naming and readability
- simplifying complex components and hooks
- separating responsibilities to make testing and debugging easier
- making future feature work safer and faster

## When should refactor happen?

Refactor should be considered when one or more of the following are true:

- a component or hook has become difficult to understand or modify
- repeated logic appears in multiple places
- bug fixes are taking too long because code is tightly coupled
- adding a small feature requires changes in many unrelated files
- test coverage is hard to add because the code is not modular

As a rule of thumb, refactor incrementally and in small, reviewable steps, preferably alongside feature work or bug fixes in the same area.

## Refactor files index

Current refactor documents in this folder:

### 2026-04-16

- [[Auth-Role-Preservation-and-Router-Re-creation-Fix-20260416|Auth Role Preservation and Router Re-creation Fix 20260416]]

### 2026-04-15

- [[Global-API-Middleware-for-Failure-Notification-with-Query-Batching-20260415|Global API Middleware for Failure Notification with Query Batching]]
- [[Notification-Provider-Bug-Fixes-20260415|Notification Provider Bug Fixes]]

### 2026-04-02

- [[Performance-Refactor-20260402|Performance Refactor]]

### 2026-03-16

- [[Waste-Search-Filters-Advanced-20260316|Waste Search Filters Advanced]]
- [[Waste-Search-Filters-20260316|Waste Search Filters]]
- [[Table-Resource-20260313|Table Resource]]
- [[Waste-Search-Table-Expand-Content-20260316|Waste Search Table Expand Content]]
