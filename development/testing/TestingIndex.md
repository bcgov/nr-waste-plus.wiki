# Testing

Human-facing index for test strategy and tooling.

## Documents

| Document | Description |
| --- | --- |
| [Frontend Testing](Frontend-testing) | Testing strategy for the frontend. |
| [Parallel Test Pipeline](Parallel-Test-Pipeline) | Parallel frontend test pipeline configuration. |
| [User Journeys](User-Journeys) | Playwright BDD end-to-end suite, CI gate, and Lighthouse outcome. |
| [Playwright Developer Guide](Playwright-Developer-Guide) | Package layout, CSS SSO setup, reporting, and CI wiring. |
| [Automated Tests](Automated-Tests) | Legacy Cypress documentation, retained for historical reference. |
| [Testing Knowledge Base](TestingKnowledgeIndex) | Troubleshooting and implementation guidance in the knowledge base. |

The 2026-11-28 Lighthouse investigation reached Exit A by handing the authenticated Playwright page to Lighthouse as its fourth argument. Thresholds are unchanged and no CDP injection is needed; details are on the [User Journeys](User-Journeys) page.
