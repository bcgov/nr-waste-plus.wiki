---
type: Guide
title: Legacy Defensive Checks
description: Test exact role boundaries, resolve authentication suppliers once, and limit JSON fallbacks to parse failures.
resource: https://github.com/bcgov/nr-waste-plus/wiki/Legacy-Defensive-Checks-Role-Supplier-JSON
tags:
  - legacy
  - security
  - testing
  - json
timestamp: 2026-11-12T00:00:00-08:00
---

## Canonical page

Use the canonical [human-readable
guidance](https://github.com/bcgov/nr-waste-plus/wiki/Legacy-Defensive-Checks-Role-Supplier-JSON)
for role-prefix edge cases, single evaluation of authentication
suppliers, and narrow Jackson parse fallbacks.

## Source files

- `legacy/src/main/java/ca/bc/gov/nrs/hrs/security/JwtRoleChecker.java`
- `legacy/src/main/java/ca/bc/gov/nrs/hrs/security/SecurityEventLoggingListener.java`
- `legacy/src/main/java/ca/bc/gov/nrs/hrs/mappers/search/ReportingUnitSearchExpandedMapper.java`
