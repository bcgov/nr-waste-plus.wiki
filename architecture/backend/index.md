# Backend

* [Backend Architecture Overview](/architecture/backend/Backend Architecture Overview.md) - This document describes the common architecture used across the Waste Plus backend applications and clarifies where each
* [Backend Conventions](/architecture/backend/Backend Conventions.md) - Sources are organized by layer under `ca.bc.gov.nrs.hrs`:
* [Backend Endpoints](/architecture/backend/Backend Endpoints.md) - The `backend` component exposes the following REST endpoints under the `/api` context.
* [Backend Overview](/architecture/backend/Backend Overview.md) - The `backend` component is the primary business logic layer for the Waste Plus application, providing RESTful APIs for f
* [Backend Patterns](/architecture/backend/Backend Patterns.md) - Controllers must be annotated with `@RestController` and `@Observed`. Endpoints should use standard mapping annotations 
* [Backend Structure](/architecture/backend/Backend Structure.md) - ```text
* [Backend Stubs](/architecture/backend/Backend Stubs.md) - The Waste Plus application uses **WireMock** for frontend development and local testing.
* [Backendpatternindex](/architecture/backend/BackendPatternIndex.md) - Merged LLM Pattern wiki docs now living under Architecture > Backend. These documents provide conventions, endpoints, pa
* [Composite Primary Key](/architecture/backend/Composite Primary Key.md) - This document explains **composite primary keys** in the context of database design and how to properly map them in Spri
* [Correlation Id Audit Propagation](/architecture/backend/Correlation-ID-Audit-Propagation.md) - Waste Plus propagates the current Micrometer trace ID into PostgreSQL transaction-local state through a Hibernate `Conne
* [Forwarding Jwt Token](/architecture/backend/Forwarding JWT Token.md) - This feature introduces secure JWT token propagation from the main backend application to the legacy API. It ensures tha
* [Json Web Tokens](/architecture/backend/JSON Web Tokens.md) - This document provides a comprehensive guide to the JSON Web Token (JWT) authentication and authorization system impleme
* [Migrating Spring Boot](/architecture/backend/Migrating Spring Boot.md) - This document provides guidelines and tips for migrating a Spring Boot application from V3.5 to V4.0.
* [Profiles And Environment Separation](/architecture/backend/Profiles and Environment Separation.md) - This page documents how profile activation and environment separation work across the two Waste Plus backend application
* [Tracing](/architecture/backend/Tracing.md) - Distributed tracing allows you to follow a request as it travels through multiple services—frontend, backend, legacy sys
