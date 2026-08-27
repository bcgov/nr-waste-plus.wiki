# Home

[Home](Home)

## About

- [Team Delivery Framework](Team-Info)

## Architecture

### Frontend

- [Architecture Overview](Frontend-Architecture-Overview)
- [Frontend Structure](Frontend-Structure)
- [Contexts and Hooks](Contexts-and-hooks)
- [Notification Events](Notification-Events)
- [Routing](Routing)
- [FAM and Authentication](Authentication)
- [Requests and External APIs](Requests-and-APIs)
- [Going Offline](Progressive-Web-App)
- [BC Government Theme](Theme)
- [React Query](React-Query)
- [Roles](Roles)

### Backend

- [Backend Architecture Overview](Backend-Architecture-Overview)
- [Backend Structure](Backend-Structure)
- [Profiles and Environment Separation](Profiles-and-Environment-Separation)
- [Security Token Forwarding](Forwarding-JWT-Token)
- [JWT Configuration](JSON-Web-Tokens)
- [Tracing and B3 Headers](Tracing)
- [Correlation ID Audit Propagation](Correlation-ID-Audit-Propagation)
- [Database Trigger Audit Process](Database-Trigger-Audit-Process)
- [Spring Boot Migration](Migrating-Spring-Boot)
- [Composite Primary Key](Composite-Primary-Key)

### Backend Wiki (LLM Pattern)

- [Backend Wiki Index](INDEX)
- **backend**
  - [Overview](overview)
  - [Patterns](patterns)
  - [Endpoints](endpoints)
  - [Conventions](conventions)
  - [Stubs](stubs)
- **legacy**
  - [Overview](overview)
  - [Patterns](patterns)
  - [Endpoints](endpoints)
  - [Conventions](conventions)
  - [Stubs](stubs)

### Cross-Cutting

- [Feature Flags](Feature-Flags)

## Development

### Local Setup

- [Build and Deployment](Build-and-Deployment)
- [Docker and Local Development](Docker)

### Conventions

- [Frontend Structure Guidelines](Frontend-Structure-Guidelines)

### Testing

- [Frontend Testing](Frontend-testing)
- [Parallel Test Pipeline](Parallel-Test-Pipeline)
- [Cypress E2E Tests](Cypress)
  - [Writing Test Scenarios](Writing-Cypress-Test-Scenarios)
  - [Step Reference](Cypress-Step-Reference)
  - [Developer Guide](Cypress-Developer-Guide)
  - [UX/UI Guide](Cypress-UX-UI-Guide)
  - [UX/UI Guide for Developers](Cypress-UX-UI-Guide-For-Developers)
  - [Test Rationales](Cypress-Rationals)

## Components

[Component Description](Components)

- **Core**
  - [Configuration Card](ConfigurationCard)
  - [Empty Section](EmptySection)
  - [Page Notification](PageNotification)
  - [Page Title](PageTitle)
  - [Subtitle](Subtitle)
  - Tags
    - [Color Tag](ColorTag)
    - [Date Tag](DateTag)
    - [Empty Value Tag](EmptyValueTag)
    - [Legacy Data Tag](LegacyDataTag)
    - [Precision Number Tag](PrecisionNumberTag)
    - [Tag Wrapper](TagWrapper)
    - [Under Construction Tag](UnderConstructionTag)
    - [Yes/No Tag](YesNoTag)
  - Selection and Listing
    - [Client Listing](ClientListing)
    - [District Item](DistrictItem)
    - [District Listing](DistrictListing)
    - [District Selection](DistrictSelection)
- **Form**
  - [Active Multi Select](ActiveMultiSelect)
  - [Autocomplete Input](AutoCompleteInput)
  - [Conditional Field](ConditionalField)
  - [Formula Input](FormulaInput)
  - [Search Input](SearchInput)
  - [Data Table](TableResource)
  - [Readonly Input](ReadonlyInput)
- **Layout**
  - [Avatar Image](AvatarImage)
  - [Client Display](ClientDisplay)
  - [District Display](DistrictDisplay)
  - [Header District Display](HeaderDistrictDisplay)
  - [Header Panel Profile](HeaderPanelProfile)
  - [Layout](Layout)
  - [Layout Header](LayoutHeader)
  - [Layout Header Global Bar](LayoutHeaderGlobalBar)
  - [Layout Header Panel](LayoutHeaderPanel)
  - [Layout Side Nav](LayoutSideNav)
  - [Theme Toggle](ThemeToggle)
- **Waste**
  - [Code Description Tag](CodeDescriptionTag)
  - [My Client Listing Columns](MyClientListing-columns)
  - [Redirect Link Tag](RedirectLinkTag)
  - [Reporting Unit Details Tombstone](ReportingUnitDetailsTombstone)
  - [Role Based Redirect Link Tag](RoleBasedRedirectLinkTag)
  - [Tooltip Redirect Link Tag](TolltipRedirectLinkTag)
  - [Tooltip Role Based Redirect Link Tag](TooltipRoleBasedRedirectLinkTag)
  - [Waste Search Table Columns](WasteSearchTable-columns)
- **Services**
  - [CorrelationIdConnectionProvider](CorrelationIdConnectionProvider)
  - [Audit Tables](Audit-Tables)
  - [DistrictVolumeProcessor](DistrictVolumeProcessor)
  - [ExcelReader](ExcelReader)
  - [MatrixParser](MatrixParser)
  - [SpreadsheetValidator](SpreadsheetValidator)

## Contexts & Hooks

- [Auth Context](context-auth)
- [Layout Context](context-layout)
- [Notification Context](context-notification)
- [Page Title Context](context-pagetitle)
- [Preference Context](context-preference)
- [Theme Context](context-theme)
- [Breakpoint Hook](hook-breakpoint)
- [Debounce Hook](hook-debounce)
- [Notification Events Hook](hook-notificationevents)
- [Offline Mode Hook](hook-offlinemode)
- [Outside Click Hook](hook-outsideclick)
- [Send Event Hook](hook-sendevent)
- [Sync Filters to Search Params Hook](hook-syncfilterstosearchparams)
- [Sync Preferences to Filters Hook](hook-syncpreferencestofilters)

## Knowledge Base

- [Knowledge Base](Knowledge-Base)
  - [Frontend Fixes](Frontend-KB)
  - [Spring Boot Tracing in Integration Tests](Spring-Boot-Tracing-in-Integration-Tests)
  - [Correlation-ID Audit Trigger — Deferred Binding and Test Hygiene](Correlation-ID-Audit-Trigger-Deferred-Binding-and-Test-Hygiene)
  - [Database Trigger Audit Process](Database-Trigger-Audit-Process)

## Work Records

- [Correlation ID Tracing Diagnostic](2026-08-25-Correlation-ID-Tracing-Diagnostic)

## Reference

- [Error Handling Guide](Errors)

## Decisions

- [ADR 001: Deferred-Bind ConnectionProvider for Transaction-Local GUC](ADR-001-Deferred-Bind-ConnectionProvider)

## Changes

- [Frontend Refactors](Frontend-Refactors)
- [Frontend Architecture Changelog](Frontend-Architecture-Changelog)
- [Backend Architecture Changelog](Backend-Architecture-Changelog)
