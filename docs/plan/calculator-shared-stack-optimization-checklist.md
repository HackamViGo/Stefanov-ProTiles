---
kind: index
id: calculator-shared-stack-optimization-checklist
title: "Calculator shared stack — execution checklist"
status: deprecated
created: 2026-11-09
updated: 2026-11-15
owner: human
related:
  - calculator-shared-stack-optimization-plan.md
  - ../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - ../standards/eslint-size-limits.md
---

## Calculator shared stack — execution checklist

> **Deprecated — not an active execution checklist.** Folder paths below (e.g.
> `src/hooks/calculator`, `src/components/...`) are historical. Policy:
> [ADR-0001](../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md).
> Any remaining open work: [product-backlog.md](./product-backlog.md).

Source:
[calculator-shared-stack-optimization-plan.md](./calculator-shared-stack-optimization-plan.md)  
Repo
status: **2026-11-09** historical snapshot (A+B+C+§12 done; Phase D/E items
below are **not** a live queue — see product backlog).

---

## Evidence and scope (§2)

- [x] ESLint line-count audit per calculator folder (p50/p95/max; 2026-11-08 in
      plan §2)
- [x] Cap derivation rule documented (p95 + 10 vs max + 10; §2.4)

---

## Phase A — Policy / ESLint (§3, §7, §9)

- [x] Add `size()` overrides: `src/hooks/calculator/**` → 105
- [x] Add `size()` override: `src/components/molecules/calculator/**` → 105
- [x] Add `size()` override: `src/components/organisms/calculator/**` → 130
- [x] Add `size()` override: `src/site/calculator/**` → 200
- [x] Add `size()` override: `src/contracts/calculator/**` → 255
- [x] Add `max-lines-per-function`: hooks calculator `.ts` → 75
- [x] Add `max-lines-per-function`: `src/site/calculator/**` → 70
- [x] Add `max-lines-per-function`: `src/contracts/calculator/**` → 80
- [x] Add `max-lines-per-function`: calculator molecules/organisms `.tsx` → 130
- [x] Verify calculator globs are **after** generic molecule/organism rules in
      `eslint.config.mjs`
- [x] Leave non-calculator size limits unchanged (§3.6)
- [x] Run `pnpm run check:light` — no new calculator `max-lines` /
      `max-lines-per-function` violations
- [x] Update `src/hooks/calculator/README.md` (domain vs removed facades; folder
      limits; ADR link when exists)

---

## Phase B — Hook consolidation (§4, §7)

Order: leaf → root.

- [x] Inline `useCoercedCalculatorAnswers` + `useCalculatorStepCanGoNext` into
      `useCalculatorFlowContext.ts`; delete micro-hook files
- [x] Merge `useCalculatorWizardStepEffects` into
      `useCalculatorFlowStepEffects.ts`; update call site
- [x] Merge `useCalculatorFlowSelect` + `calculatorFlowHandlersSelection` into
      handlers/answers
- [x] Inline `assembleCalculatorWizardReturn` into `useCalculatorFlow.ts`;
      delete assembler file
- [x] Collapse facade: single `useCalculatorFlow` in `useCalculatorFlow.ts`;
      remove `useCalculatorFlowState.ts`
- [x] Inline `omitStringKey` / `omitNumberKey` into
      `useCalculatorFlowQuantity.ts`; delete `calculatorFlowRecord.ts`
- [x] Run
      `pnpm exec vitest run tests/site/calculator tests/contracts/calculator`
- [x] Confirm knip/depcruise clean after merges

**Scratch only (not in `src/`):**

- [x] Post-merge drafts in `.tmp/_sim/` (G1–G5; 2026-11-08)

---

## Phase C — UI DRY (§4, §7)

- [x] Replace `ChoiceCard.tsx` + `ToggleCard.tsx` with
      `CalculatorOptionCard.tsx`
- [x] Update `calculatorStepOptionCards.tsx` imports only
- [x] Run component/calculator tests + `bathroomRegression.test.ts` unchanged

---

## Phase D — Four branches, data-first (§5, §7)

**Shared DATA (already on disk):**

- [x] `content/calculator/bathroom.json`
- [x] `content/calculator/interior.json`
- [x] `content/calculator/exterior.json`
- [x] `content/calculator/staircase.json`
- [x] All four branches listed in `content/calculator-page.json` categories

**Per-branch acceptance (parse + estimate regression; mirror
`bathroomRegression.test.ts`):**

- [x] Bathroom — `flowContent.test.ts`, `bathroomRegression.test.ts`, related
      site/contract tests
- [ ] Interior — validate JSON via `parseFlow`; add/adjust regression tests
- [ ] Exterior — validate JSON via `parseFlow`; add/adjust regression tests
- [ ] Staircase — full regression suite (partial: `recomputeEstimate.test.ts` /
      contract spots only today)
- [ ] Extend `contracts` / `site` TS **only** where estimate rules differ (no
      new branch UI folders)
- [ ] No new calculator molecules unless a new option **kind** appears

**Verification:**

- [ ] `pnpm exec vitest run tests/site/calculator/flowContent.test.ts` (+
      per-branch regressions for interior, exterior, staircase)

---

## Phase E — Coverage gate (§6, §7)

- [ ] Add Vitest coverage config scoped to calculator paths
- [ ] Add `test:coverage:calculator` script in `package.json`
- [ ] Set per-path thresholds (hooks ~70%, organism ~60%, contracts ~80%, site
      ~70%; tune in CI)
- [ ] Document exclusions (types-only files from §6)
- [ ] Baseline then raise to target; optional pre-push scope
- [ ] `pnpm run test:coverage:calculator` fails when per-file % drops below
      agreed thresholds

---

## Definition of done (§10)

- [x] ESLint calculator overrides merged; `pnpm run check`
- [x] Hook/file merges from §4 complete; knip/depcruise clean
- [x] `ChoiceCard` / `ToggleCard` consolidated
- [ ] `interior`, `exterior`, `staircase` JSON validated + tests at bathroom bar
- [ ] Coverage gate on calculator paths meets agreed %
- [x] README updated (hooks calculator + optional `ARCHITECTURE.md` note on
      folder limits)

**Note:** `.tmp/final/` captured a full check run on 2026-11-07 (`ALLDONE`);
that predates this plan’s ESLint/merge work and does **not** satisfy §10.

---

## Documentation and ADR (§12)

- [x] Create
      `docs/decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md`
      from template
- [x] `pnpm run check:frontmatter` passes for ADR (when wired)
- [x] Update `src/hooks/calculator/README.md`; link ADR
- [x] Update `ARCHITECTURE.md` (one shared wizard; data in `content/`; ADR
      pointer)
- [x] Cross-link archived calculator completion plan (“Structural policy”; no
      new TS per branch)
- [x] `.cursor/rules/architecture.mdc` paragraph + ADR link
- [x] Add `docs/standards/eslint-size-limits.md`
- [x] Document proposed calculator coverage in `docs/standards/testing.md` (CI
      gate Phase E not enabled)
- [x] Plan + checklist moved to `docs/plan/` (`.tmp/` copies removed)

---

## Explicit non-goals (§1) — do not check off by mistake

- [ ] Do **not** expect ~49 files saved from limit changes alone
- [ ] Do **not** add `interior/` / `exterior/` / `staircase/` under
      `src/components` or `src/hooks`
- [ ] Do **not** merge `parseFlow*` / `estimateFlow*` domains for lint only
- [ ] Do **not** disable `max-lines`, `complexity`, or `max-depth` globally
