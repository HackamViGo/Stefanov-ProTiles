---
kind: standard
id: plan-2026-12-11-owner-findings
title: "Plan: owner findings before the merge to main"
status: active
created: 2026-12-11
updated: 2026-12-11
owner: human
---

# Owner Findings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the four findings the owner made on `dev` before merging to
`main` (GitHub #119–#122, the last issues used).

**Architecture:** Rules first (already written in `SPEC.md` §4.5 and
`docs/reference/contacts-spec.md` §2, §4). Selection logic stays pure in
`src/contracts/calculator/answers.ts`; UI hooks and `QuantityCard` only route
events. Contacts change is layout and dead-code removal.

**Tech Stack:** Next.js, React, TypeScript, Vitest (node env, `tests/**/*.test.ts`),
Playwright (`tests/e2e`, Desktop Chrome, needs `pnpm build`).

**Spec:** `SPEC.md` `C4.5-5`–`C4.5-8`, `C2-7`;
`docs/reference/contacts-spec.md` `K2-1`, `K2-5`, `K2-6`, `K4-4`.

## Global Constraints

- Every test cites its rule: `// spec: <ID>`. No test for a rule without an ID.
- Strict gates: zero warnings. A suppression carries an inline WHY comment.
- No new dependency. No version change.
- `C2-6`: no dead exports, files or content keys after a removal.
- UI copy is Bulgarian and lives in `content/*.json`; code is English.
- Implementers do not commit; the lead commits each task on `dev`.
- Run one unit file: `pnpm exec vitest run <file>`. E2E: `pnpm build` then
  `pnpm exec playwright test <file>`.

## Review Focus

- Exclusive group candidate left empty → old card and its summary line stay
  unchanged (Task 2 test `candidateLeftEmptyKeepsOld`).
- While a candidate is open, the summary and the tile-format area measure
  read only the card with a positive value, never the empty candidate
  (Task 2 test `summaryIgnoresCandidate`).
- Check square on a multiple-mode card deselects only that card (Task 2).
- `prefillFrom` when step 2 area is missing or escaped (`unknownArea`) →
  field empty, no crash (Task 3).
- Contacts without phone env → form only, no empty column (Task 1).

---

### Task 1: Contacts layout (#119)

**Files:**
- Modify: `src/ui/components/organisms/contacts/ContactsPageLayout.tsx`,
  `src/ui/components/templates/contacts/ContactsPageTemplate.tsx`,
  `src/ui/CSS/contacts/layout.css`, `src/ui/CSS/contacts/handoff.css`,
  `src/logic/contacts/loadContactsPage.ts`, `content/contacts/contacts.json`,
  `src/ui/CSS/tokens/README.md` (component map lines)
- Delete: `src/ui/components/organisms/contacts/ContactDetails.tsx`,
  `tests/ui/organisms/contactDetails.test.ts`
- Test: `tests/ui/organisms/contacts/` (existing K4-4 test),
  `tests/logic/contacts/loadContactsPage.test.ts`, `tests/e2e/contacts-smoke.spec.ts`

- [ ] **Step 1:** Update tests first: `loadContactsPage` no longer returns the
  `details` title/emailLabel/mailButtonLabel (`// spec: K2-1`); layout renders
  no `.contact-details` and no `.contact-layout__details` (`// spec: K2-1`);
  with a hand-off, desktop order in DOM/CSS puts the form first and the board
  second (`// spec: K4-4`). Run them: FAIL.
- [ ] **Step 2:** Remove `ContactDetails` and its props/keys. Keep
  `callButtonLabel` (used by the form's submit row, `K2-6`). The layout is the
  form, plus the board on the right when a hand-off exists (≥ 960px,
  `CONTACTS_DESKTOP_MIN_WIDTH_PX`); mobile keeps the bar above the form
  (`K4-4`, #110). Without a hand-off the form is centred as `--form-only` today.
- [ ] **Step 3:** Remove CSS rules for `.contact-details*` and the
  `details form` grid areas. Run the unit files and
  `pnpm exec playwright test tests/e2e/contacts-smoke.spec.ts`: PASS.

### Task 2: Exclusive candidate and check-square deselect (#120)

**Files:**
- Modify: `src/contracts/calculator/answers.ts` (`selectOption` :278,
  `setQuantity` :504, `cleanQuantitySelections` :213, `finalizeStepAnswers`),
  `src/contracts/calculator/summary.ts` (`applyTileFormatAreaMeasure` :946 if
  needed), `src/ui/hooks/calculator/questionBoard/questionBoardSelectionActions.ts`
  (`runSelect` :80, raw-text drop :36-57, `runQuantityBlurCommit` :176),
  `src/ui/components/molecules/QuantityCard.tsx` (`handleSurfaceClick` :238),
  `src/contracts/calculator/questionBoardViewModel.ts` (selected state per card)
- Test: `tests/contracts/calculator/answers.test.ts`,
  `tests/e2e/calculator-bathroom-quantity.spec.ts` or a new interior e2e

**Interfaces:**
- Produces: `deselectOption({ step, group, option, prev }): StepAnswers` in
  `answers.ts` (removes the id from `selected[group.id]` and its
  `quantities` entry, then `finalizeStepAnswers`).
- Candidate state: `selected[group.id]` of an `exclusive` group may hold
  `[old, candidate]` where only `old` has a positive quantity. A commit of a
  positive valid value on the candidate collapses it to `[candidate]` and
  drops `old`'s quantity. `cleanQuantitySelections` already removes a
  candidate without a quantity when it is not the `keepOptionId`.

- [ ] **Step 1:** Unit tests in `answers.test.ts` (`// spec: C4.5-6`):
  `candidateKeepsOld` (A=12 selected, select B → selected `[A,B]`, A still 12);
  `candidateCommitReplacesOld` (then commit B=8 → selected `[B]`, no A
  quantity); `candidateLeftEmptyKeepsOld` (blur-clear B → selected `[A]`,
  A=12); `noCandidateWhenOldEmpty` (A selected without value, select B →
  `[B]`, today's behaviour); `choiceOptionStillExclusive` (exclusive
  choice-kind options switch at once). `// spec: C4.5-7`:
  `deselectOptionClears` for an exclusive and a multiple group.
  `// spec: C4.5-6` `summaryIgnoresCandidate`: summary lines and `area`
  measure for `[A=12, B empty]` equal those for `[A=12]`. Run: FAIL.
- [ ] **Step 2:** Implement in `answers.ts`; the collapse happens on commit
  (the path `runQuantityBlurCommit` / Enter uses), not on each keystroke.
  `runSelect` must not drop the old card's raw text while it is kept.
- [ ] **Step 3:** `QuantityCard.handleSurfaceClick`: when the card is selected
  and the click target is inside `.calculator-option__check`, call a new
  `onDeselect` prop (routed to `deselectOption`, also clearing
  `quantityStrings[option.id]`) instead of focusing the field. Visual state:
  both cards show selected while the candidate is open.
- [ ] **Step 4:** E2E (interior `formatAndArea`, `tileFormat`): fill T03 = 12,
  click T04, click outside → T03 still selected with 12; click T04, type 8,
  Enter → only T04 selected; click T04's check square → T04 deselected, field
  gone. Cite `C4.5-6`, `C4.5-7`. Run unit + e2e: PASS.

### Task 3: Substrate fields with prefill (#121)

**Files:**
- Modify: `src/contracts/calculator/branchSchema.ts` (:69-88, add optional
  `prefillFrom: string` to quantity options), `content/calculator/interior.json`
  (`preparation` → `substrate`: P02–P05 become `kind: "quantity"` with
  `prefillFrom: "area"`, drop `quantityFrom`), `src/contracts/calculator/answers.ts`
  or the selection action (prefill on select), `summary.ts` only if pricing of
  these lines needs it
- Test: `tests/contracts/calculator/answers.test.ts`,
  `tests/content/` interior content test

**Interfaces:**
- Consumes: Task 2's `selectOption` (candidate rules do not apply: group is
  `multiple`).
- Produces: `resolvePrefillQuantity(option, measures): number | undefined`
  in `src/contracts/calculator/` (positive measure value or `undefined`).

- [ ] **Step 1:** Tests `// spec: C4.5-8`: selecting P02 with area 24 gives
  quantity 24; with no area (or `unknownArea`) gives no quantity and the card
  stays selected with an empty field; an edited value 10 is kept; the summary
  line for P02 = 24 × unit price equals today's `quantityFrom` result for the
  same area. Content test: every substrate option is `kind: "quantity"` with
  `prefillFrom: "area"` (`// spec: C2-7`). Run: FAIL.
- [ ] **Step 2:** Implement. The measure map from earlier steps is built in
  `summary.ts:975-1003`; reuse it, do not copy it (`C2-6`). Run: PASS.

### Task 4: Console error (#122)

**Files:** found by the run. Helper: `tests/e2e/attachConsoleErrorCollector.ts`.

- [ ] **Step 1:** After Tasks 1–3, `pnpm build`, then a Playwright run (mobile
  375×812 and desktop 1440×900) through every branch to the final screen, The
  Hook, then `<contacts>`. Record every console error/warning with URL and step.
- [ ] **Step 2:** Fix the cause. If an existing e2e spec can assert zero
  console errors on that path with `attachConsoleErrorCollector`, extend it
  with the rule ID the path belongs to. If nothing reproduces, report that
  with the run log; do not invent a fix.
