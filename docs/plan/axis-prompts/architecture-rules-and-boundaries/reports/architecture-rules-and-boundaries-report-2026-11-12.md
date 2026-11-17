---
kind: index
id: architecture-rules-and-boundaries-report-2026-11-12
title: "Architecture, project rules and boundaries — audit report"
status: active
created: 2026-11-12
updated: 2026-11-12
owner: agent
applies_to:
  [
    "src/",
    "scripts/check-*.ts",
    "docs/decisions/ADR-0003-src-layer-architecture.md",
    "ARCHITECTURE.md",
    "AGENTS.md",
    ".dependency-cruiser.cjs",
    "eslint.config.mjs",
  ]
---

## Architecture, project rules and boundaries — 2026-11-12

Parent agent: Phase 0–6 axis audit. Parallel audit slices; consolidated
findings; in-scope fixes without gate weakening; parent-verified
`pnpm run check` (exit 0).

## Executive summary

The four-layer model (`content/` → `logic/` → `contracts/` → `ui/` + `app/`
seam) is **coherent and enforced in `src/`**: `depcruise` reports 0 violations;
eight marketing slugs stay aligned via `pageSlugs.ts`, layout scripts, and
`pathListDrift` tests.

Gaps were **documentation drift** (page seam wording, subpages,
`contracts/shared`, agent entrypoints), **incomplete gates** (nested `page.tsx`
import rules), and **optional consolidation** (calculator fragmentation is
policy-driven per ADR-0001).

This run tightened `check-template-routes` for all `app/**/page.tsx`, refreshed
canonical docs/runbooks, merged project slug list logic, added `project.config`
route drift test, and fixed minor contract duplication.

## 1. Layer model and enforcement

| ID             | Severity | Summary                                                       | Decision / status                                            |
| -------------- | -------- | ------------------------------------------------------------- | ------------------------------------------------------------ |
| ARCH-LAYER-001 | Info     | `src/` import graph clean                                     | **Verified** — `depcruise` 0 violations                      |
| ARCH-LAYER-002 | Med      | `tests/` / `scripts/` outside depcruise scope                 | **Open** — document exemption vs extend graph (owner policy) |
| ARCH-LAYER-003 | Med      | `tests/contracts/**` imports logic parsers                    | **Open** — mirror production graph or accept test-only edges |
| ARCH-LAYER-004 | Med      | ESLint lacks molecule cross-folder rules (depcruise has them) | **Open** — optional ESLint parity                            |
| ARCH-LAYER-007 | Med      | Nested `page.tsx` not in template import gate                 | **Fixed** — `check-template-routes` scans all app pages      |
| ARCH-LAYER-013 | Low      | ADR subpages wording vs `[slug]` routes                       | **Fixed** — `architecture.mdc` + runbook cross-links         |

## 2. Source-of-truth drift (docs ↔ tooling)

| ID                 | Severity | Summary                                            | Decision / status                                               |
| ------------------ | -------- | -------------------------------------------------- | --------------------------------------------------------------- |
| ARCH-DRIFT-003     | High     | Docs said `contracts/shared/`; checker forbids it  | **Fixed** — runbook + ADR-aligned wording (no checker change)   |
| ARCH-DRIFT-005     | High     | TREE / UI-LOGIC-DATA: “page reads Data”            | **Fixed** — page calls Logic only                               |
| ARCH-DRIFT-007     | High     | Runbook missing `pageSlugs.ts` / content contract  | **Fixed** — `add-marketing-page.md` step 1                      |
| ARCH-DRIFT-009     | Med      | Stale `contracts/inquiry/*` in UI-LOGIC-DATA       | **Fixed** — `related:` paths                                    |
| ARCH-DRIFT-014     | Med      | AGENTS.md listed `.cursorrules` as arch SSoT       | **Fixed** — ADR-0003 + `architecture.mdc`                       |
| ARCH-DRIFT-006/008 | Med      | Dual SSoT `project.config` vs `pageSlugs`          | **Partial** — drift test for top-level `ui.routes`; no codegen  |
| ARCH-DRIFT-001/002 | High     | Nested routes not in placement/route registry docs | **Partial** — gates for imports; full route registry still open |

## 3. Route addition path

| ID                 | Summary                        | Status                       |
| ------------------ | ------------------------------ | ---------------------------- |
| ARCH-ROUTE-001–003 | Runbook registry gaps          | **Fixed** (see §2)           |
| ARCH-ROUTE-007     | Nested pages import gate       | **Fixed** + Vitest           |
| ARCH-ROUTE-004–005 | Title key triple SSoT          | **Open** — future drift test |
| ARCH-ROUTE-008     | `smokeSiteLoaders` manual list | **Open** — monitor           |

Walk-through: adding a ninth slug still requires coordinated edits (`pageSlugs`,
`contentLayoutContract`, four layout scripts, content JSON, loaders, template,
page). Automated gates **catch omissions** after step 1 updates.

## 4. Contracts duplication

| ID                     | Severity | Summary                                                | Status                                          |
| ---------------------- | -------- | ------------------------------------------------------ | ----------------------------------------------- |
| ARCH-CONTRACTS-002     | High     | Parallel pricing types (logic vs calculator contracts) | **Escalation** — unify vs keep snapshot         |
| ARCH-CONTRACTS-001     | High     | knip `ignoreIssues` on calculator contracts            | **Escalation** — remove ignore (GATE-EVADE-002) |
| ARCH-CONTRACTS-009     | Low      | Duplicate `LineDraftInput`                             | **Fixed**                                       |
| ARCH-CONTRACTS-012     | Low      | Literal branch list in loader                          | **Fixed** — `BRANCH_IDS`                        |
| ARCH-CONTRACTS-004–011 | Med/Low  | Parse vs view-model mirrors                            | **Open** — incremental `Pick`/alias             |

**Verified:** no UI→logic type imports; no contracts→logic imports.

## 5. Fragmentation

| ID                | Summary                            | Status                                         |
| ----------------- | ---------------------------------- | ---------------------------------------------- |
| ARCH-FRAG-001–004 | Calculator file count and caps     | **By design** (ADR-0001) — record only         |
| ARCH-FRAG-006     | Projects dual slug list files      | **Fixed** — `projectsManifestSlugs.ts`         |
| ARCH-FRAG-008     | Shared pricing spine across routes | **Open** — document in runbooks; no ADR change |

## 6. State in hooks (calculator / projects)

| ID                 | Summary                                            | Status                                    |
| ------------------ | -------------------------------------------------- | ----------------------------------------- |
| ARCH-HOOKS-001–002 | JSX / nudge UI in `ui/hooks/calculator/workspace/` | **Open** — move to organism (refactor)    |
| ARCH-HOOKS-003     | Calculator URL lacks two-way step sync             | **Open** — product decision               |
| ARCH-HOOKS-012–013 | Projects math/motion in hooks not contracts        | **Open** — parity with calculator pattern |
| ARCH-HOOKS-005–006 | No logic/UI import violations                      | **Verified**                              |

## 7. Carve-outs

| ID                | Summary                                        | Justified in writing          | Status                   |
| ----------------- | ---------------------------------------------- | ----------------------------- | ------------------------ |
| ARCH-CAVE-008/026 | Second fs module `listProjectGalleryImages.ts` | **Fixed** — `ARCHITECTURE.md` | **Fixed**                |
| ARCH-CAVE-031     | knip calculator ignore                         | Gate report only              | **Escalation**           |
| ARCH-CAVE-030     | Unused `*Actions.ts` depcruise paths           | Reserved pattern              | **Open** — ADR one-liner |
| ARCH-CAVE-002–005 | Depcruise-only molecule rules                  | Depcruise comments            | **OK**                   |

## 8. Server vs client bundles

| ID               | Summary                             | Status                                  |
| ---------------- | ----------------------------------- | --------------------------------------- |
| ARCH-SRV-001–005 | No server leaks into UI graph       | **Verified**                            |
| ARCH-SRV-007–008 | Implicit `"use client"` via parents | **Open** — hygiene; not a live leak     |
| ARCH-SRV-009     | `layout.tsx` imports theme hook     | **Documented** — intentional FOUC guard |

## 9. Module cohesion

| ID                | Summary                                          | Status              |
| ----------------- | ------------------------------------------------ | ------------------- |
| ARCH-COHE-001     | No barrel files                                  | **Verified**        |
| ARCH-COHE-002     | Zero circular deps                               | **Verified**        |
| ARCH-COHE-005–006 | knip ignore + depcruise orphan skip on contracts | Tied to escalations |

## 10. Agent instructions

| ID             | Summary                                     | Status                                                            |
| -------------- | ------------------------------------------- | ----------------------------------------------------------------- |
| ARCH-AGENT-001 | AGENTS arch pointer                         | **Fixed**                                                         |
| ARCH-AGENT-003 | `architecture.mdc` without canonical header | **Partial** — subpages updated; add “Canonical: ADR-0003” (local) |
| ARCH-AGENT-008 | Triple repetition ADR + ARCHITECTURE + mdc  | **Accepted** — ADR canon, others narrative                        |

## Escalations

| ID           | Item                                                                 | Options                                           | Recommendation                                   |
| ------------ | -------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------ |
| ESC-ARCH-001 | Remove `knip.jsonc` `ignoreIssues` for `src/contracts/calculator/**` | (A) Remove and prune exports; (B) Keep ignore     | **(A)** — aligns with strict gates               |
| ESC-ARCH-002 | Unify pricing catalog types (`pricingTypes` vs `estimateFlowTypes`)  | (A) Single contract unions; (B) Keep mapper layer | **(A)** for long-term; (B) acceptable short-term |
| ESC-ARCH-003 | `tests/contracts` importing logic                                    | (A) ESLint test graph; (B) Document exemption     | **(B)** unless tests move to `tests/logic`       |
| ESC-ARCH-004 | Move `calculatorWorkspacePanels` to organisms                        | Large UI refactor vs status quo                   | Defer until calculator UX work                   |

## Fixes applied (this run)

1. `scripts/check-template-routes.ts` — all `page.tsx` import rules; allow
   `next/*`.
2. `tests/ui/templates/templateRouteContract.test.ts` — nested page contract.
3. `tests/gates/pathListDrift.test.ts` — `project.config` top-level routes.
4. `src/logic/projects/projectsManifestSlugs.ts` — merged slug helpers.
5. `estimateFlowMaterialize.ts` — shared `LineDraftInput`.
6. `loadCalculatorPage.ts` — `BRANCH_IDS`.
7. Docs: `AGENTS.md`, `ARCHITECTURE.md`, `TREE.md`, `UI-LOGIC-DATA.md`,
   `add-marketing-page.md`, ADR-0003 dates, `architecture.mdc` subpages.
8. Frontmatter fix on unrelated axis report blocking `validate-frontmatter` in
   `check:light`.

## Regression protection

| Guard                            | Covers                           |
| -------------------------------- | -------------------------------- |
| `check-template-routes` + Vitest | Nested `page.tsx` seam           |
| `pathListDrift` + new test       | `project.config` vs `PAGE_SLUGS` |
| Existing `depcruise` / ESLint    | Layer graph (unchanged)          |

## Verification

| Check             | Result                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| `pnpm run check`  | **Pass** (parent agent, 2026-11-12)                                                               |
| Parent spot-check | Template gate on `services/[slug]`, `projects/[slug]`; `projectsManifestSlugs` imports; doc edits |

## Out of scope observations

- Pre-existing `typescript-strictness` report frontmatter corrected to satisfy
  `validate-frontmatter` (not architecture content).
- CI/Vercel parity gaps remain in gate-integrity axis.

## Open items (not blocked)

- Document title triple SSoT drift test.
- ESLint parity for molecule cross-folder rules.
- Projects gallery dual-URL runbook paragraph.
- Consolidation of pricing type mirrors (escalations).
