# Directory Update Log

## 2026-12-03

* **S3 audit triage (owner-approved):** Canonicalized 2 Playwright BDD dev guides (`Writing Playwright BDD Scenarios`, `Playwright BDD Step Reference`) and rewrote 2 KB companions as short summaries (`writing-scenarios`, `step-reference`), preserving reciprocal links.
* **S3 navigation cleanup:** Merged unique direct guide links from `kb/Knowledge Base.md` into `KnowledgeBaseIndex.md`, updated `kb/index.md`, and removed the obsolete `kb/Knowledge Base.md` (1 file deleted).
* **S3 hub/index links:** Added 8 missing inbound links across `BackendPatternIndex`, `ChangesIndex`, `DevelopmentIndex`, `CodesIndex`, and `RefactorIndex` (O1-O8).
* **S3 cross-links:** Added related links for 6 pairs (M3-M5, M7-M9) across architecture, decisions, KB, codes, and testing indexes/pages; no pages moved.

## 2026-12-02

* Restructured `Home.md` to mirror the sidebar sections with bare flat-name hub links.
* Removed duplicate stub concepts from `okf/kb/backend/`; OKF indexes now link to the canonical `/kb/backend/` pages.
* Link repair: 42 links across 12 pages — 29 rewritten to GitHub source blob URLs, 4 retargeted to canonical flat page names, 1 retargeted to `React-Query`, and 8 planned-but-unwritten references unlinked to plain text.

## 2026-10-23

* Added `development/Object-Storage-Configuration-Contract.md` — object storage
  configuration sources, deployment binding, rotation, verification, and
  troubleshooting.
* Indexed the page in the human and OKF development indexes.

## 2026-10-19

* Added pattern guide `patterns/FrontendTypeBoundary.md` — canonical type home, Zod 4 wire-schema rulebook, Java DTO nullability mapping, query-hook gotchas, and the atomic type-move protocol (learnings from the frontend types consolidation, branch `chore/tech-debt-types`).
* Added kb guide `kb/frontend/frontend-verification-tooling-gotchas.md` — dual tsc typecheck, zsh/ESLint file-list, Playwright stale-server, and Lombok LSP gotchas.
* Updated `development/conventions/Frontend Structure Guidelines.md` (Domain Model Organization) and `architecture/frontend/Frontend Structure.md` (resolved shared-types gap) to reflect the implemented `src/types/` barrel.
* Indexed both new pages in human and OKF indexes; removed dead `kb/frontend/Frontend KB.md` index entry.

## 2026-10-09

- Added six reusable security knowledge guides under `/kb/security/` and indexed the collection.
- Updated Home, Sidebar, and Footer navigation and contribution guidance.

## 2026-10-05

- Updated `Feature-Flags.md` — new registry row and flag-detail section for `reporting-unit-block-details-enabled` (issue #1369, decision D9): what it gates, defaults, owner/removal criteria, and the environment matrix (PR preview true; test/prod off; e2e CI true; a11y CI off with test-level runtime injection; local `.env` true); schema contract list extended.

## 2026-09-16

- Added pattern guide `kb/frontend/testing-library-formula-create-patterns.md` — Test Patterns — Formula Create Screen Coverage.
- Updated `kb/frontend/index.md` to reference the new pattern guide.
- Cross-linked related guides `testing-library-carbon-combobox.md`, `testing-library-no-node-access.md`, `testing-library-prefer-user-event.md` to the new pattern guide.
- Updated `kb/frontend/FrontendKnowledgeIndex.md` to index the new pattern guide.

## 2026-09-11

- Regenerated index.md to strict OKF format.
