# Security Knowledge Base

Reusable security investigation, implementation, and validation guidance.

| Entry | Description |
| --- | --- |
| [Security Finding Evidence and Disposition](Security-Finding-Evidence-and-Disposition) | Separate source concerns, runtime evidence, deployment reachability, and finding status. |
| [Scoped Authorization and Nested Resources](Scoped-Authorization-and-Nested-Resources) | Bind requests to caller scope and authorize parents before child-resource access. |
| [JWT Filter-Chain Validation](JWT-Filter-Chain-Validation) | Test token validation through the configured HTTP security chain. |
| [Security Configuration Deployment Chain](Security-Configuration-Deployment-Chain) | Trace security settings from deployment templates to effective runtime values. |
| [Security Event Logging](Security-Event-Logging) | Verify security-event status, filter reachability, data minimization, and exactly-once behavior. |
| [Security CI, Test, and Supply-Chain Gates](Security-CI-Test-and-Supply-Chain-Gates) | Confirm which tests and artifact-integrity controls CI actually enforces. |
