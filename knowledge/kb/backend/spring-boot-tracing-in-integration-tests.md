---
type: Convention
title: Spring Boot Tracing in Integration Tests
description: Spring Boot 4.1 integration tests need explicit tracing auto-configuration when they must report spans or extract propagation headers.
tags: [spring-boot, testing, micrometer-tracing, backend]
timestamp: 2026-08-25T00:00:00Z
---

# The gotcha

In Spring Boot 4.1, `@SpringBootTest` deliberately does not configure tracing components that report data. A test can therefore receive a no-op `Tracer`, no propagator beans, and `SimpleObservationRegistry` even when the application has the expected Micrometer Tracing and Brave dependencies.

Dependency output alone cannot distinguish a missing runtime module from this intentional test behavior.

# Fix

Add `@AutoConfigureTracing` to an integration test that needs reporting tracing components. The annotation is provided by the test-scope artifact `org.springframework.boot:spring-boot-micrometer-tracing-test:4.1.0`. In this project it was added directly because it was not transitively available.

# Diagnostic order

Check the tracer implementation, propagator beans, and observation registry; read the Spring Boot testing documentation; confirm the test context; then add `@AutoConfigureTracing` when reporting tracing is required. Do not treat a dependency tree as causal evidence by itself.

# Citations

[1] [Using Tracing in Spring Boot tests](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html#testing-spring-boot-applications.tracing)

[2] [Spring Boot Actuator tracing](https://docs.spring.io/spring-boot/reference/actuator/tracing.html)
