<!-- markdownlint-disable MD013 -->

# District Average Parity Fixtures — #1214

The fixture contract is maintained in [ADR 003: District Average Parity Fixture Contract](../../Decisions/ADR-003-District-Average-Parity-Fixture-Contract.md). That decision record is the canonical source for the eight JSON fixtures, their provenance and shape, residual allocation, the DB-only formula policy, and downstream backend/frontend reuse.

The JSON resources remain in `backend/src/test/resources/fixtures/district-average/`.

**Branch:** `feat/1214-formula-golden-case-parity-pack`  
**Source:** Provincial v1.1 workbook + Waste Manual p52-54 (dispersed ≥50% → 40%, Table 4-2) and p37 Table 3-5 / p38 Table 3-6 benchmarks. Interior Zone names per `InteriorZoneDto` (`Dry belt` | `Transition zone` | `Wet belt`), Coast sections per `CoastSectionDto` (`Mature` | `Immature`). Values recomputed via HALF_UP 3dp (Java BigDecimal / Python Decimal HALF_UP); executable formulas stay DB-only.

> **What these are:** Golden-case _expected-value_ oracles for backend tests (#1221 engine must match `expected` bit-for-bit) and later #1223 Monaco preview parity. They are not runtime config — the system never evaluates fixture-embedded formulas. Real formulas live in `hrs.district_volume_formula` (`#1219` carry-forward, `#1248` API: `DistrictVolumeFormulaEntity`, `declaredVariables`).

## Track A — delivered now (5/8, no PO block)

| #   | File                                    | Area     | Zone / Maturity                  | Key rule exercised                            | Minimal citation                                   | Inputs snapshot                                    |
| --- | --------------------------------------- | -------- | -------------------------------- | --------------------------------------------- | -------------------------------------------------- | -------------------------------------------------- |
| 1   | `INTERIOR-DRY-BELT-01.json`             | INTERIOR | Dry belt                         | Baseline (no dispersed, no heli)              | Provincial v1.1 + Manual p38 Table 3-6 Dry belt    | 10ha DCC, PLI600 SX400, factor 1.0 → expected 91.7 |
| 2   | `INTERIOR-TRANSITION-DISPERSED-01.json` | INTERIOR | Transition zone                  | Dispersed ≥50% → ×0.4 (Manual Table 4-2)      | Provincial v1.1 + Manual p53 Table 4-2             | 5.5ha DCS 60% dispersed → expected 82.368          |
| 3   | `INTERIOR-WET-BELT-01.json`             | INTERIOR | Wet belt                         | `tableLevelFactor` 1.25 (hrs.district_volume) | Provincial v1.1 + Manual p38 Table 3-6 Wet         | 8ha DKM factor 1.25 → expected 679.9               |
| 4   | `COAST-IMMATURE-01.json`                | COASTAL  | Immature, benchmark 10           | Coast H10=10 (Manual p37 Table 3-5)           | Manual p37 Table 3-5 Coast Immature                | 6ha DCC HW550 CW450 heli false → 171.0             |
| 5   | `COAST-MATURE-HELI-01.json`             | COASTAL  | Mature, heli 1.35×, benchmark 35 | `heli_logging=true` Coast-only                | Manual p37 + heli_multiplier (hrs.district_volume) | 7.2ha DKM heli 1.35 → 323.676                      |

All 5 have `residualAllocation: []` (values chosen to round cleanly and avoid RANK allocation — needed for unblocked Track A). `roundedTotalM3 == halfUp(unroundedTotalM3, 3)` verified.

## Track B — deferred to EOD PO answers (OQ-1/OQ-3, +3 files to reach 8)

| #   | Planned file                           | Blocked reason                                          | Shape                                                                       |
| --- | -------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------- |
| 6   | `INTERIOR-RESIDUAL-OVER-ALLOC-01.json` | **OQ-1** RANK-1 residual (workbook-only, manual 0 hits) | 3 species where rounded per-grade sum ≠ total → residual absorbed by RANK 1 |
| 7   | `COAST-RESIDUAL-UNDER-ALLOC-01.json`   | **OQ-1** same, Coast variant                            | Coast totals with small volumes triggering ≤0.001 suppression               |
| 8   | `INTERIOR-TRANSITION-RESIDUAL-01.json` | **OQ-1** + dispersed edge                               | Dispersed 0.4 _and_ residual so ordering is explicit                        |

**OQ-1 wording to confirm by EOD:** "Per-grade residual allocation via RANK (M13=1) from workbook I34/O13 — does PO confirm workbook-only logic carries verbatim to backend or should manual's silence suppress it? Tick always 0.001 M3 HALF_UP?"  
**OQ-3:** Manual p52-54 vs p37-38 split phrasing for workbookReference.

## Shape contract (stripped)

- Each file: `caseId` (UPPER-KEBAB), `area` (INTERIOR|COASTAL), `benchmarkZone` (Dto-exact), `maturity` (Coast-only), `workbookReference` (minimal workbook + Manual page citation), `inputs` {districtCode, netWasteAreaHa, tableLevelFactor, has_dispersed_retention, heli_logging, heli_multiplier?, species[{code,grade,volumeM3}], benchmark{zone,valueM3PerHa,source}}, `expected` {unroundedTotalM3, roundedTotalM3, residualAllocation[{species,grade,residualM3}]}.
- No `expected.trace`, no sheet/cell formulas in JSON — executable formulas stay DB-only per policy.
- Schema: `schema.json` (draft-07, `workbookReference` pattern `Manual p|Provincial|Coast`). Validate: `python3 -m json.tool` or `ajv validate -s schema.json -d '*.json'`.
- Deterministic, locale-independent (`.` decimal), UTF-8, 2-space pretty-print.

## Verification (AC-1..AC-3)

```bash
# shape + count
ls backend/src/test/resources/fixtures/district-average/*.json | wc -l  # expect 5 now, 8 after Track B
for f in backend/src/test/resources/fixtures/district-average/*.json; do python3 -m json.tool "$f" >/dev/null && echo ok $f || echo bad $f; done
# schema
python3 -c "import json, jsonschema, pathlib; s=json.load(open('backend/src/test/resources/fixtures/district-average/schema.json')); [jsonschema.validate(json.load(open(str(p))), s) or print('ok',p.name) for p in pathlib.Path('backend/src/test/resources/fixtures/district-average').glob('*.json') if p.name!='schema.json']"
# parity — HALF_UP 3dp
python3 -c "from decimal import Decimal, ROUND_HALF_UP; import json, pathlib; [print(p.name, Decimal(str(json.load(open(p))['expected']['unroundedTotalM3'])).quantize(Decimal('0.001'), rounding=ROUND_HALF_UP)==Decimal(str(json.load(open(p))['expected']['roundedTotalM3'])) ) for p in pathlib.Path('backend/src/test/resources/fixtures/district-average').glob('*.json') if p.name!='schema.json']"
```

Second-reviewer sign-off and downstream ack (#1220/#1221) still required before merge — AC-7/AC-8 gates.

## Divergence from #1214 (per product instruction)

> **#1214 as written** asks for `workbookReference` with exact `sheet / cell range` (e.g. `I34`, `O13:Q13`, `B37:N53`, `D9=...`) and to preserve unrounded trace (`districtPerHa`, `perGradeUnrounded`, `perGradeResidual`, `trace`) in `expected`.
>
> **Product rule (you):** Executable formulas must not be exposed in fixtures — they live only in `hrs.district_volume_formula` (seeded via `#1219`, served via `#1248` `DistrictVolumeFormulaEntity`/`declaredVariables`). Fixtures are pure _expected-value oracles_ (`inputs` + `expected` totals/residuals) for `#1221`/`#1223` parity checks.
>
> **What we did:** Stripped `expected.trace` and all `D9=`/`O42=`/`RANK` cell expositions. `workbookReference` now carries only the workbook name + Manual page/table (e.g. "Manual p38 Table 3-6"). Full cell-level exposition was captured during extraction in `~/Plans/.../artifacts/` (not committed) and can be re-added only if the DB-only policy changes. Git history on this feature branch contains only stripped form except ephemeral `/tmp` probes; if prior commits leaked trace, branch can be renamed and cherry-picked per your note — divergence is intentional and documented here.

## Implications for downstream (#1220/#1221/#1223)

- #1220 parser: `declaredVariables` namespaces `config.* submission.* species.* hbs.*` map to flattened `inputs` keys; no workbook import.
- #1221 engine: assert `roundedTotalM3 == halfUp(unroundedTotalM3,3)` and `sum(per-species rounded)+sum(residualAllocation)==roundedTotalM3` (1e-9 tolerance) with 0.001 tick; dispersed 0.4 is multiplicative before species split; heli 1.35 is Coast-only.
- #1223 Monaco preview: mathjs must use BigNumber 64 HALF_UP 3dp (Spike 1222 harness parity 7/7) — diverges if Number used.

---

_Manual p52-54 dispersed excerpt and district matrix captured in plan artifacts (`~/Plans/.../feat-1214-parity-pack/artifacts/`), not in fixtures._
