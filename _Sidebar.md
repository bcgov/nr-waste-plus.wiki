# Home

[Home](Home)

## About

- [Team Delivery Framework](about/Team-Info)

## Architecture

### Frontend

- [Architecture Overview](architecture/frontend/Frontend-Architecture-Overview)
- [Frontend Structure](architecture/frontend/Frontend-Structure)
- [Contexts and Hooks](architecture/frontend/Contexts-and-hooks)
- [Notification Events](architecture/frontend/Notification-Events)
- [Routing](architecture/frontend/Routing)
- [FAM and Authentication](architecture/frontend/Authentication)
- [Requests and External APIs](architecture/frontend/Requests-and-APIs)
- [Going Offline](architecture/frontend/Progressive-Web-App)
- [BC Government Theme](architecture/frontend/Theme)
- [React Query](architecture/frontend/React-Query)
- [Roles](architecture/frontend/Roles)

### Backend

- [Backend Architecture Overview](architecture/backend/Backend-Architecture-Overview)
- [Backend Structure](architecture/backend/Backend-Structure)
- [Profiles and Environment Separation](architecture/backend/Profiles-and-Environment-Separation)
- [Security Token Forwarding](architecture/backend/Forwarding-JWT-Token)
- [JWT Configuration](architecture/backend/JSON-Web-Tokens)
- [Tracing and B3 Headers](architecture/backend/Tracing)
- [Spring Boot Migration](architecture/backend/Migrating-Spring-Boot)
- [Composite Primary Key](architecture/backend/Composite-Primary-Key)

### Backend Wiki (LLM Pattern)

- [Backend Wiki Index](backend/INDEX)
- **backend**
  - [Overview](backend/backend/overview)
  - [Patterns](backend/backend/patterns)
  - [Endpoints](backend/backend/endpoints)
  - [Conventions](backend/backend/conventions)
  - [Stubs](backend/backend/stubs)
- **legacy**
  - [Overview](backend/legacy/overview)
  - [Patterns](backend/legacy/patterns)
  - [Endpoints](backend/legacy/endpoints)
  - [Conventions](backend/legacy/conventions)
  - [Stubs](backend/legacy/stubs)

### Cross-Cutting

- [Feature Flags](architecture/Feature-Flags)

## Development

### Local Setup

- [Build and Deployment](development/local-setup/Build-and-Deployment)
- [Docker and Local Development](development/local-setup/Docker)

### Conventions

- [Frontend Structure Guidelines](development/conventions/Frontend-Structure-Guidelines)

### Testing

- [Frontend Testing](development/testing/Frontend-testing)
- [End-to-End Tests](development/testing/Automated-Tests)
- [Parallel Test Pipeline](development/testing/Parallel-Test-Pipeline)
- [Cypress](development/testing/cypress/Cypress)
  - [Writing Test Scenarios](development/testing/cypress/Writing-Cypress-Test-Scenarios)
  - [Step Reference](development/testing/cypress/Cypress-Step-Reference)
  - [Developer Guide](development/testing/cypress/Cypress-Developer-Guide)

## Components

[Component Description](codes/frontend/Components)

- **Core**
  - [Configuration Card](codes/frontend/core/ConfigurationCard)
  - [Empty Section](codes/frontend/core/EmptySection)
  - [Page Title](codes/frontend/core/PageTitle)
  - [Subtitle](codes/frontend/core/Subtitle)
  - Tags
    - [Color Tag](codes/frontend/core/Tags/ColorTag)
    - [Date Tag](codes/frontend/core/Tags/DateTag)
    - [Empty Value Tag](codes/frontend/core/Tags/EmptyValueTag)
    - [Legacy Data Tag](codes/frontend/core/Tags/LegacyDataTag)
    - [Precision Number Tag](codes/frontend/core/Tags/PrecisionNumberTag)
    - [Tag Wrapper](codes/frontend/core/Tags/TagWrapper)
    - [Under Construction Tag](codes/frontend/core/Tags/UnderConstructionTag)
    - [Yes/No Tag](codes/frontend/core/Tags/YesNoTag)
  - Selection and Listing
    - [Client Listing](codes/frontend/core/ClientListing)
    - [District Item](codes/frontend/core/DistrictItem)
    - [District Listing](codes/frontend/core/DistrictListing)
    - [District Selection](codes/frontend/core/DistrictSelection)
- **Form**
  - [Active Multi Select](codes/frontend/Form/ActiveMultiSelect)
  - [Autocomplete Input](codes/frontend/Form/AutoCompleteInput)
  - [Conditional Field](codes/frontend/Form/ConditionalField)
  - [Formula Input](codes/frontend/Form/FormulaInput)
  - [Search Input](codes/frontend/Form/SearchInput)
  - [Data Table](codes/frontend/Form/TableResource)
  - [Readonly Input](codes/frontend/Form/ReadonlyInput)
- **Layout**
  - [Avatar Image](codes/frontend/Layout/AvatarImage)
  - [Client Display](codes/frontend/Layout/ClientDisplay)
  - [District Display](codes/frontend/Layout/DistrictDisplay)
  - [Header District Display](codes/frontend/Layout/HeaderDistrictDisplay)
  - [Header Panel Profile](codes/frontend/Layout/HeaderPanelProfile)
  - [Layout](codes/frontend/Layout/Layout)
  - [Layout Header](codes/frontend/Layout/LayoutHeader)
  - [Layout Header Global Bar](codes/frontend/Layout/LayoutHeaderGlobalBar)
  - [Layout Header Panel](codes/frontend/Layout/LayoutHeaderPanel)
  - [Layout Side Nav](codes/frontend/Layout/LayoutSideNav)
  - [Theme Toggle](codes/frontend/Layout/ThemeToggle)
- **Waste**
  - [Code Description Tag](codes/frontend/Waste/CodeDescriptionTag)
  - [My Client Listing Columns](codes/frontend/Waste/MyClientListing-columns)
  - [Redirect Link Tag](codes/frontend/Waste/RedirectLinkTag)
  - [Reporting Unit Details Tombstone](codes/frontend/Waste/ReportingUnitDetailsTombstone)
  - [Role Based Redirect Link Tag](codes/frontend/Waste/RoleBasedRedirectLinkTag)
  - [Tooltip Redirect Link Tag](codes/frontend/Waste/TolltipRedirectLinkTag)
  - [Tooltip Role Based Redirect Link Tag](codes/frontend/Waste/TooltipRoleBasedRedirectLinkTag)
  - [Waste Search Table Columns](codes/frontend/Waste/WasteSearchTable-columns)
- **Services**
  - [ExcelReader](codes/frontend/services/ExcelReader)

## Contexts & Hooks

- [Auth Context](codes/frontend/context-and-hook/context-auth)
- [Layout Context](codes/frontend/context-and-hook/context-layout)
- [Notification Context](codes/frontend/context-and-hook/context-notification)
- [Page Title Context](codes/frontend/context-and-hook/context-pagetitle)
- [Preference Context](codes/frontend/context-and-hook/context-preference)
- [Theme Context](codes/frontend/context-and-hook/context-theme)
- [Breakpoint Hook](codes/frontend/context-and-hook/hook-breakpoint)
- [Debounce Hook](codes/frontend/context-and-hook/hook-debounce)
- [Offline Mode Hook](codes/frontend/context-and-hook/hook-offlinemode)
- [Outside Click Hook](codes/frontend/context-and-hook/hook-outsideclick)
- [Send Event Hook](codes/frontend/context-and-hook/hook-sendevent)
- [Sync Filters to Search Params Hook](codes/frontend/context-and-hook/hook-syncfilterstosearchparams)
- [Sync Preferences to Filters Hook](codes/frontend/context-and-hook/hook-syncpreferencestofilters)

## Reference

- [Error Handling Guide](reference/errors/Errors)

## Changes

- [Frontend Refactors](changes/refactors/frontend/Frontend-Refactors)
- [Frontend Architecture Changelog](changes/Frontend-Architecture-Changelog)
- [Backend Architecture Changelog](changes/Backend-Architecture-Changelog)
