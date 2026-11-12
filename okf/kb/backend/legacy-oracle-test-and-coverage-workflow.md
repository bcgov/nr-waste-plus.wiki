---
type: Guide
title: Legacy Oracle Test and Coverage Workflow
description: Run legacy unit and Oracle integration tests and interpret merged JaCoCo reports.
resource: https://github.com/bcgov/nr-waste-plus/wiki/Legacy-Oracle-Test-and-Coverage-Workflow
tags:
  - legacy
  - testing
  - oracle
  - coverage
timestamp: 2026-11-12T00:00:00-08:00
---

## Canonical page

Use the canonical [human-readable
workflow](https://github.com/bcgov/nr-waste-plus/wiki/Legacy-Oracle-Test-and-Coverage-Workflow)
for the `mvn verify -P all-tests` command, Oracle Testcontainers
requirements, report locations, JaCoCo exclusions, and shared-fixture
guidance.

## Source files

- `legacy/pom.xml`
- `legacy/src/test/java/ca/bc/gov/nrs/hrs/extensions/AbstractTestContainerIntegrationTest.java`
