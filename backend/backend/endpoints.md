# Backend Component — Endpoints

The `backend` component exposes the following REST endpoints under the `/api` context.

| Method | Path | Controller Method | Auth | Description |
|---|---|---|---|---|
| GET | `/forest-clients/{clientNumber}` | `getForestClient` | Yes | Get client by number |
| GET | `/forest-clients/byNameAcronymNumber` | `searchForestClients` | Yes | Autocomplete search |
| GET | `/forest-clients/searchByNumbers` | `searchByNumbers` | Yes | Batch lookup |
| GET | `/forest-clients/clients` | `getMyClients` | Yes | List user's clients |
| GET | `/search/reporting-units` | `search` | Yes | Search reporting units |
| GET | `/search/reporting-units-users` | `getUsers` | Yes | List users for unit |
| GET | `/codes/districts` | `getDistricts` | Yes | Get district codes |
| GET | `/codes/samplings` | `getSamplings` | Yes | Get sampling codes |
| GET | `/codes/assess-area-statuses` | `getStatuses` | Yes | Get area statuses |
| PUT | `/users/preferences` | `savePreferences` | Yes | Save user preferences |
| PUT | `/users/bookmarks/{ruId}` | `addBookmark` | Yes | User bookmark RU |
| DELETE | `/users/bookmarks/{ruId}` | `removeBookmark` | Yes | Remove bookmark |

> ⚠ This inventory is generated from source analysis. Refer to Swagger/OpenAPI docs for full schema details.
