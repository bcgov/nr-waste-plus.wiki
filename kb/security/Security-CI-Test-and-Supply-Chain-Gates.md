# Security CI, Test, and Supply-Chain Gates

A green command proves only the checks that command actually runs. Confirm the build lifecycle, profiles, test engine, and workflow command before using a result as security evidence.

## Prove the test gate

Record the exact command, profile, and whether each relevant test ran. Check the project's Surefire and Failsafe configuration, coverage steps, and separately bound style checks. A helper that runs unit tests may omit integration tests; a default `verify` command may skip tests or leave Checkstyle outside its lifecycle.

If a harness fails before sending HTTP, record the failure as environment-blocked. Preserve the first startup or compile error, runtime profile, and exact command. Do not count it as a pass or application-level reproduction. For generated-code or coverage anomalies, preserve the failed result and compare it with a clean isolated run before attributing it to source changes.

## Check effective supply-chain controls

Inspect the command the workflow invokes, not only package metadata or a declared policy field. A script-allowlist setting is not an enforced install restriction unless the package manager or workflow consumes it. HTTPS protects transport but does not verify an artifact checksum.

Test both the expected install and a negative integrity case. A wrong digest should stop execution before the downloaded tool runs. If install scripts are disabled, verify that required native binaries still install through an explicit, reviewed step.

## Waste Plus example and limits

The review found Cypress `allowScripts` metadata that the relevant `npm ci` jobs did not consume, and Maven wrapper downloads without configured checksums. These were control gaps, not evidence of malicious execution or archive tampering. The reviewed changes used `npm ci --ignore-scripts` with explicit Cypress installation and SHA-256 wrapper pins; a wrong-digest test stopped before Maven execution.

The verification record distinguished task-specific compile and Checkstyle checks from a full Maven verification run. Report only the gates that actually ran.

## Evidence sources

- `final/security-coverage-test-plan-2026-10-05.md`
- `final/dependency-build-review-2026-10-05.md`
