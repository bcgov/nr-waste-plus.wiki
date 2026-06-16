# Home

[[Home]]

## About

- [[about/Team-Info|Team Delivery Framework]]

## Architecture

### Frontend

- [[architecture/frontend/Frontend-Architecture-Overview|Architecture Overview]]
- [[architecture/frontend/Frontend-Structure|Frontend Structure]]
- [[architecture/frontend/Contexts-and-hooks|Contexts and Hooks]]
- [[architecture/frontend/Notification-Events|Notification Events]]
- [[architecture/frontend/Routing]]
- [[architecture/frontend/Authentication|FAM and Authentication]]
- [[architecture/frontend/Requests-and-APIs|Requests and External APIs]]
- [[architecture/frontend/Progressive-Web-App|Going Offline]]
- [[architecture/frontend/Theme|BC Government Theme]]
- [[architecture/frontend/React-Query|React Query]]
- [[architecture/frontend/Roles]]

### Backend

- [[architecture/backend/Backend-Architecture-Overview|Backend Architecture Overview]]
- [[architecture/backend/Backend-Structure|Backend Structure]]
- [[architecture/backend/Profiles-and-Environment-Separation|Profiles and Environment Separation]]
- [[architecture/backend/Forwarding-JWT-Token|Security Token Forwarding]]
- [[architecture/backend/JSON-Web-Tokens|JWT Configuration]]
- [[architecture/backend/Tracing|Tracing and B3 Headers]]
- [[architecture/backend/Migrating-Spring-Boot|Spring Boot Migration]]
- [[architecture/backend/Composite-Primary-Key|Composite Primary Key]]

### Backend Wiki (LLM Pattern)

- [[backend/INDEX|Backend Wiki Index]]
- **backend**
  - [[backend/backend/overview|Overview]]
  - [[backend/backend/patterns|Patterns]]
  - [[backend/backend/endpoints|Endpoints]]
  - [[backend/backend/conventions|Conventions]]
  - [[backend/backend/stubs|Stubs]]
- **legacy**
  - [[backend/legacy/overview|Overview]]
  - [[backend/legacy/patterns|Patterns]]
  - [[backend/legacy/endpoints|Endpoints]]
  - [[backend/legacy/conventions|Conventions]]
  - [[backend/legacy/stubs|Stubs]]

### Cross-Cutting

- [[architecture/Feature-Flags|Feature Flags]]

## Development

### Local Setup

- [[development/local-setup/Build-and-Deployment|Build and Deployment]]
- [[development/local-setup/Docker|Docker and Local Development]]

### Conventions

- [[development/conventions/Frontend-Structure-Guidelines|Frontend Structure Guidelines]]

### Testing

- [[development/testing/Frontend-testing|Frontend Testing]]
- [[development/testing/Automated-Tests|End-to-End Tests]]
- [[development/testing/Parallel-Test-Pipeline|Parallel Test Pipeline]]
- [[development/testing/cypress/Cypress]]
  - [[development/testing/cypress/Writing-Cypress-Test-Scenarios|Writing Test Scenarios]]
  - [[development/testing/cypress/Cypress-Step-Reference|Step Reference]]
  - [[development/testing/cypress/Cypress-Developer-Guide|Developer Guide]]

## Components

[[codes/frontend/Components|Component Description]]

- **Core**
  - [[codes/frontend/core/ConfigurationCard|Configuration Card]]
  - [[codes/frontend/core/EmptySection|Empty Section]]
  - [[codes/frontend/core/PageTitle|Page Title]]
  - [[codes/frontend/core/Subtitle]]
  - Tags
    - [[codes/frontend/core/Tags/ColorTag|Color Tag]]
    - [[codes/frontend/core/Tags/DateTag|Date Tag]]
    - [[codes/frontend/core/Tags/EmptyValueTag|Empty Value Tag]]
    - [[codes/frontend/core/Tags/LegacyDataTag|Legacy Data Tag]]
    - [[codes/frontend/core/Tags/PrecisionNumberTag|Precision Number Tag]]
    - [[codes/frontend/core/Tags/TagWrapper|Tag Wrapper]]
    - [[codes/frontend/core/Tags/UnderConstructionTag|Under Construction Tag]]
    - [[codes/frontend/core/Tags/YesNoTag|Yes/No Tag]]
  - Selection and Listing
    - [[codes/frontend/core/ClientListing|Client Listing]]
    - [[codes/frontend/core/DistrictItem|District Item]]
    - [[codes/frontend/core/DistrictListing|District Listing]]
    - [[codes/frontend/core/DistrictSelection|District Selection]]
- **Form**
  - [[codes/frontend/Form/ActiveMultiSelect|Active Multi Select]]
  - [[codes/frontend/Form/AutoCompleteInput|Autocomplete Input]]
  - [[codes/frontend/Form/ConditionalField|Conditional Field]]
  - [[codes/frontend/Form/FormulaInput|Formula Input]]
  - [[codes/frontend/Form/SearchInput|Search Input]]
  - [[codes/frontend/Form/TableResource|Data Table]]
  - [[codes/frontend/Form/ReadonlyInput|Readonly Input]]
- **Layout**
  - [[codes/frontend/Layout/AvatarImage|Avatar Image]]
  - [[codes/frontend/Layout/ClientDisplay|Client Display]]
  - [[codes/frontend/Layout/DistrictDisplay|District Display]]
  - [[codes/frontend/Layout/HeaderDistrictDisplay|Header District Display]]
  - [[codes/frontend/Layout/HeaderPanelProfile|Header Panel Profile]]
  - [[codes/frontend/Layout/Layout]]
  - [[codes/frontend/Layout/LayoutHeader|Layout Header]]
  - [[codes/frontend/Layout/LayoutHeaderGlobalBar|Layout Header Global Bar]]
  - [[codes/frontend/Layout/LayoutHeaderPanel|Layout Header Panel]]
  - [[codes/frontend/Layout/LayoutSideNav|Layout Side Nav]]
  - [[codes/frontend/Layout/ThemeToggle|Theme Toggle]]
- **Waste**
  - [[codes/frontend/Waste/CodeDescriptionTag|Code Description Tag]]
  - [[codes/frontend/Waste/MyClientListing-columns|My Client Listing Columns]]
  - [[codes/frontend/Waste/RedirectLinkTag|Redirect Link Tag]]
  - [[codes/frontend/Waste/ReportingUnitDetailsTombstone|Reporting Unit Details Tombstone]]
  - [[codes/frontend/Waste/RoleBasedRedirectLinkTag|Role Based Redirect Link Tag]]
  - [[codes/frontend/Waste/TolltipRedirectLinkTag|Tooltip Redirect Link Tag]]
  - [[codes/frontend/Waste/TooltipRoleBasedRedirectLinkTag|Tooltip Role Based Redirect Link Tag]]
  - [[codes/frontend/Waste/WasteSearchTable-columns|Waste Search Table Columns]]
- **Services**
  - [[codes/frontend/services/ExcelReader]]

## Contexts & Hooks

- [[codes/frontend/context-and-hook/context-auth|Auth Context]]
- [[codes/frontend/context-and-hook/context-layout|Layout Context]]
- [[codes/frontend/context-and-hook/context-notification|Notification Context]]
- [[codes/frontend/context-and-hook/context-pagetitle|Page Title Context]]
- [[codes/frontend/context-and-hook/context-preference|Preference Context]]
- [[codes/frontend/context-and-hook/context-theme|Theme Context]]
- [[codes/frontend/context-and-hook/hook-breakpoint|Breakpoint Hook]]
- [[codes/frontend/context-and-hook/hook-debounce|Debounce Hook]]
- [[codes/frontend/context-and-hook/hook-offlinemode|Offline Mode Hook]]
- [[codes/frontend/context-and-hook/hook-outsideclick|Outside Click Hook]]
- [[codes/frontend/context-and-hook/hook-sendevent|Send Event Hook]]
- [[codes/frontend/context-and-hook/hook-syncfilterstosearchparams|Sync Filters to Search Params Hook]]
- [[codes/frontend/context-and-hook/hook-syncpreferencestofilters|Sync Preferences to Filters Hook]]

## Reference

- [[reference/errors/Errors|Error Handling Guide]]

## Changes

- [[changes/refactors/frontend/Frontend-Refactors|Frontend Refactors]]
- [[changes/Frontend-Architecture-Changelog|Frontend Architecture Changelog]]
- [[changes/Backend-Architecture-Changelog|Backend Architecture Changelog]]
