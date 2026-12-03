<!-- markdownlint-disable MD013 -->

# ADR 003: District Average Parity Fixture Contract

## Status

Accepted

## Context

Issue [#1214](https://github.com/bcgov/nr-waste-plus/issues/1214) provides the
District Average parity pack used to establish expected-value cases for the
calculation engine. The pack contains eight JSON fixtures covering Interior
zones, Coast maturity, helicopter logging, dispersed retention, and residual
allocation. The fixtures are test oracles, not runtime configuration.

The source material is the Provincial v1.1 workbook and the Waste Manual. The
Manual supplies the Coast benchmark tables on pages 37–38 and the dispersed-
retention eligibility and reduction on pages 52–54. Interior zone names match
`InteriorZoneDto` (`Dry belt`, `Transition zone`, and `Wet belt`); Coast maturity
values match `CoastSectionDto` (`Mature` and `Immature`). Expected values use
three-decimal `HALF_UP` rounding, consistent with Java `BigDecimal` and Python
`Decimal`.

## Decision

Keep the eight parity cases as external JSON resources under
`backend/src/test/resources/fixtures/district-average/`. Each fixture is a
deterministic, locale-independent expected-value oracle with `inputs` and
expected totals and residuals. The fixture set is:

| #   | Fixture                                 | Coverage                                                                    |
| --- | --------------------------------------- | --------------------------------------------------------------------------- |
| 1   | `INTERIOR-DRY-BELT-01.json`             | Interior Dry belt baseline                                                  |
| 2   | `INTERIOR-TRANSITION-DISPERSED-01.json` | Transition zone with at least 50% dispersed retention and the 0.4 reduction |
| 3   | `INTERIOR-WET-BELT-01.json`             | Wet belt with `tableLevelFactor` 1.25                                       |
| 4   | `COAST-IMMATURE-01.json`                | Coast Immature benchmark of 10 m³/ha                                        |
| 5   | `COAST-MATURE-HELI-01.json`             | Coast Mature benchmark of 35 m³/ha with the 1.35 helicopter multiplier      |
| 6   | `INTERIOR-RESIDUAL-OVER-ALLOC-01.json`  | Positive residual allocation                                                |
| 7   | `COAST-RESIDUAL-UNDER-ALLOC-01.json`    | Negative residual allocation                                                |
| 8   | `INTERIOR-TRANSITION-RESIDUAL-01.json`  | Dispersed retention combined with positive residual allocation              |

The stripped fixture shape is:

- `caseId` in UPPER-KEBAB form; `area` as `INTERIOR` or `COASTAL`;
  DTO-exact `benchmarkZone`; and Coast-only `maturity`.
- `workbookReference` containing only minimal workbook and Manual page/table
  provenance.
- `inputs` containing the district code, net waste area, table-level factor,
  dispersed-retention flag, helicopter fields, species volumes, and benchmark
  source/value.
- `expected` containing `unroundedTotalM3`, `roundedTotalM3`, and
  `residualAllocation` entries identified by species and grade.

Residual allocation is explicit and deterministic. Round species values to
three decimals with `HALF_UP`, calculate the residual for each grade, and assign
that residual to the highest-volume species in 0.001 m³ increments. Values at
or below 0.001 m³ are treated as zero using `HALF_UP`. The engine must preserve
the rounded grade total after species rounding and residual allocation.

Executable formulas and calculation traces are prohibited in the fixtures,
runtime configuration, and frontend code. In particular, fixtures must not
contain `expected.trace`, sheet/cell formula expressions, or an unrounded
calculation trace. The database remains the source of executable formula
configuration in `hrs.district_volume_formula`; fixtures carry only inputs and
expected outputs.

## Consequences

- Backend parity tests can compare engine output with stable, reviewable JSON
  oracles and require exact three-decimal agreement.
- The same JSON shape can be reused by future frontend preview parity checks,
  including the planned Monaco-based preview, without exposing executable
  formulas to the client.
- Source provenance remains auditable at the workbook and Manual page/table
  level without publishing formula internals or extraction traces.
- Formula changes require an explicit update to database-owned configuration
  and corresponding expected-value review; fixture files are not a formula
  language or a runtime fallback.

## Alternatives Considered

1. **Embed formulas or traces in each fixture.** Rejected because product policy
   prohibits exposing executable formulas and calculation traces in fixtures,
   runtime configuration, and frontend code.
2. **Store the cases as Java constants.** Rejected because external JSON is
   easier to review and diff, can be schema-validated independently, and can be
   reused by non-Java parity tooling.
3. **Use only aggregate totals.** Rejected because per-grade residual entries
   are needed to verify conservation and highest-volume allocation behavior.

## Follow-up

- The backend calculation engine must consume the eight fixtures and verify
  `roundedTotalM3 == halfUp(unroundedTotalM3, 3)` plus per-grade conservation.
- Future frontend parity work may consume the same JSON resources, but must not
  move formula execution or formula traces into the fixtures or client.
- Keep the fixture schema and JSON deterministic: UTF-8, decimal points, and
  two-space pretty-printing.

## Related

- [District Average Parity Fixtures](District-Average-Parity-Fixtures) — KB guide for fixture usage and verification.

## Sources

- [Issue #1214](https://github.com/bcgov/nr-waste-plus/issues/1214)
- [Issue #1221](https://github.com/bcgov/nr-waste-plus/issues/1221) — backend
  calculation engine parity consumer
- [Issue #1223](https://github.com/bcgov/nr-waste-plus/issues/1223) — future
  frontend preview parity consumer
- [ADR 002: Gate 1222 — Monaco + mathjs Security and Parity Verdict](ADR-002-Gate-1222-Monaco-MathJS-Security-Parity)
- Waste Manual, pages 37–38 (benchmark tables) and pages 52–54
  (dispersed-retention rules)
- Provincial v1.1 workbook (district values and calculation behavior)
