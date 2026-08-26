---
type: Refactor
title: Correlation ID Tracing Diagnostic
description: Corrected debugging narrative for the Spring Boot web integration test that initially reported a missing audit correlation ID.
tags: [spring-boot, testing, debugging, b3, correlation-id]
timestamp: 2026-08-25T00:00:00Z
---

# Investigation path

The initial assumption that MockMvc did not run servlet tracing was wrong. MockMvc applies registered filter and observation infrastructure. The blocker was the deliberate no-op reporting behavior of `@SpringBootTest`.

The full `@SpringBootTest(webEnvironment = RANDOM_PORT)` hierarchy was confirmed, ruling out an incorrect test slice. Dependency and disabling-property hypotheses were investigated and ruled out. The application enables observation annotations, tracing export, B3 propagation, and sampling; the test only raises sampling to `1.0`.

The dependency tree accurately showed the Micrometer Tracing APIs, Brave bridge, and Brave libraries, but not `spring-boot-micrometer-tracing-brave`. The conclusion that this missing module caused the failure was withdrawn. Spring Boot's intentional test behavior explained the same no-op symptoms.

# Resolution

Spring Boot's testing documentation identified `@AutoConfigureTracing`. With the test-scope `spring-boot-micrometer-tracing-test:4.1.0` dependency and annotation, a fixed inbound B3 trace ID propagated through the web integration test and the audit correlation assertion passed.

# Diagnostic lesson

Accurate dependency and configuration evidence can support the wrong causal conclusion when framework behavior produces identical symptoms. Consult framework test documentation early when a test reports a no-op tracer or empty propagators.

# Verification

The isolated correlation test and full Maven verification passed with zero failures and errors. A real socket request was attempted separately but returned `401` because `@WithMockJwt` does not create a signed bearer token; that result did not establish a production servlet-runtime tracing limitation.

# Citations

[1] [Using Tracing in Spring Boot tests](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html#testing-spring-boot-applications.tracing)

[2] [Spring Boot Actuator tracing](https://docs.spring.io/spring-boot/reference/actuator/tracing.html)
