# Frontend

* [Auth Role Preservation And Router Re Creation Fix 20260416](/changes/refactors/frontend/Auth Role Preservation and Router Re-creation Fix 20260416.md) - Stabilized `user.roles` reference in `AuthProvider` to prevent unnecessary router recreation on periodic token refresh c
* [File-Based Router Migration 20261022](/changes/refactors/frontend/File-Based Router Migration 20261022.md) - Replaced the hand-built TanStack Router route registry with file-based routing: routes are files under `src/routes/`, the tree is generated
* [Frontend Refactors](/changes/refactors/frontend/Frontend Refactors.md) - This section documents frontend refactor work: why it was needed, what changed, and how the changes improve maintainabil
* [Frontendrefactorindex](/changes/refactors/frontend/FrontendRefactorIndex.md) - Human-facing index for frontend refactor records.
* [Global Api Middleware For Failure Notification With Query Batching 20260415](/changes/refactors/frontend/Global API Middleware for Failure Notification with Query Batching 20260415.md) - Implements a global API error handling strategy and query batching optimization for waste search filters. Silent CORS/ne
* [Notification Provider Bug Fixes 20260415](/changes/refactors/frontend/Notification Provider Bug Fixes 20260415.md) - Follow-up bug fixes to the notification event system refactor. The changes
* [Performance Refactor 20260402](/changes/refactors/frontend/Performance Refactor 20260402.md) - **Date:** April 2–8, 2026 **Scope:** Production JS/CSS bundle size and Lighthouse mobile performance (FCP, LCP, Speed In
* [Table Resource 20260313](/changes/refactors/frontend/Table Resource 20260313.md) - The `TableResource` component was refactored to separate toolbar customization concerns from the core table rendering fl
* [Waste Search Filters 20260316](/changes/refactors/frontend/Waste Search Filters 20260316.md) - The `WasteSearchFilters` component was refactored to separate data loading and filter-state orchestration from the filte
* [Waste Search Filters Advanced 20260316](/changes/refactors/frontend/Waste Search Filters Advanced 20260316.md) - The `WasteSearchFiltersAdvanced` component has been refactored to separate concerns and improve maintainability. The 445
* [Waste Search Table Expand Content 20260316](/changes/refactors/frontend/Waste Search Table Expand Content 20260316.md) - The `WasteSearchTableExpandContent` component was refactored to reduce heavy JSX repetition while preserving the exact r
