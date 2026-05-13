# Legacy Component — Endpoints

The `legacy` component exposes the following endpoints under the `/api` context.

| Method | Path | Controller Method | Description |
|---|---|---|---|
| GET | `/reporting-units` | `search` | Search reporting units |
| GET | `/reporting-units/ex/{ruId}/{areaId}` | `searchEx` | Detailed unit search |
| GET | `/reporting-units-users` | `getUsers` | List users for unit |
| GET | `/my-forest-clients` | `getMyClients` | List user's clients |
| GET | `/codes/districts` | `getDistricts` | District codes |
| GET | `/codes/samplings` | `getSamplings` | Sampling codes |
| GET | `/codes/assess-area-statuses` | `getStatuses` | Area status codes |

> ⚠ This inventory is generated from source analysis.
