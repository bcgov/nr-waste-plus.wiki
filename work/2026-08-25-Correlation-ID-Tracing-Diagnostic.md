# Correlation ID Tracing Diagnostic

## Scope

This diagnostic records how the correlation-ID web integration failure was isolated and corrected. It is a debugging record, not the reusable implementation pattern. The raw [spike results](https://github.com/bcgov/nr-waste-plus/blob/main/SPIKE_RESULTS.md) remain the historical record; this page restructures the corrected findings for future investigations.

## Investigation path

The first hypothesis was that MockMvc did not run servlet tracing. That was wrong: MockMvc applies registered filter and observation infrastructure. The actual blocker was the deliberate no-op reporting behavior of `@SpringBootTest`.

The test was confirmed to use the full `@SpringBootTest(webEnvironment = RANDOM_PORT)` hierarchy, so an incorrect test slice was ruled out. Dependency and disabling-property hypotheses were also investigated. The application enables observation annotations, tracing export, B3 propagation, and sampling; the test only raises sampling to `1.0`.

The resolved dependency tree showed the Micrometer Tracing APIs, Brave bridge, and Brave libraries, but not `spring-boot-micrometer-tracing-brave`. That evidence was accurate, but the conclusion that the missing module caused the failure was withdrawn. The same symptoms were explained by Spring Boot's intentional test-context behavior.

## Resolution

Spring Boot's testing documentation identified `@AutoConfigureTracing`. The test received that annotation from the test-scope `spring-boot-micrometer-tracing-test:4.1.0` dependency. With the annotation in place, a fixed inbound B3 trace ID propagated through the web integration test and the audit correlation assertion passed.

## Diagnostic lesson

Accurate dependency and configuration evidence can support the wrong causal conclusion when framework behavior produces identical symptoms. Check framework test documentation early when a test reports a no-op tracer, empty propagators, or a simple observation registry.

## Verification recorded by the spike

- The isolated correlation test passed after the annotation and test dependency were added.
- The full Maven verification passed with zero failures and errors.
- The test used the real PostgreSQL Testcontainers database.
- A real socket request was attempted separately but returned `401` because `@WithMockJwt` does not create a signed bearer token; that result did not establish a production servlet-runtime tracing limitation.

## Citations

[1] [Using Tracing in Spring Boot tests](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html#testing-spring-boot-applications.tracing)

[2] [Spring Boot Actuator tracing](https://docs.spring.io/spring-boot/reference/actuator/tracing.html)
