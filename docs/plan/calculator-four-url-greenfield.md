---
kind: standard
id: calculator-four-url-greenfield
title: "Calculator four URLs — implementation plan"
status: deprecated
created: 2026-11-10
updated: 2026-11-15
---

## Calculator four URLs — implementation plan (TDD)

> **Deprecated.** Canonical product shape is a **single** `/calculator` route
> with category query (and redirects from old `/calculator/<branch>` paths in
> `next.config.ts`). See
> [ADR-0003](../decisions/ADR-0003-src-layer-architecture.md). Do not execute
> this multi-URL greenfield plan.

Historical audit notes (local-only, gitignored — not on a fresh clone):
`.artefacts/calculator-ui-component-maps.md`,
`.artefacts/ui-calculator-inquiry-atomic-violations.md`.

Evolve existing calculator: shared stacks under one URL. Pricing via
`list-of-prices.json` → logic → contracts → page.

---

## Decisions log

| ID      | Decision                                                                                                                                                                                                                            |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1      | **1 URL = 1 page = 1 template** (hub + 4 branches).                                                                                                                                                                                 |
| D2      | Each branch URL is its **own page** (bathroom ≠ “mode”).                                                                                                                                                                            |
| D3      | **No** per-branch folders under `logic/`, `contracts/`, `organisms/`, `hooks/`.                                                                                                                                                     |
| D4      | **`organisms/calculator/`:** **CalculatorPicker**, **CalculatorBranchWorkspace**, **CalculatorOffer** only.                                                                                                                         |
| D5      | Branch template: `PageHero` + **session** + **BranchWorkspace** + **Offer** (**siblings**; Offer not inside Workspace).                                                                                                             |
| D6      | **calculatorBranchSession.tsx** = hooks/session only — not a fourth UI organism.                                                                                                                                                    |
| D7      | **BranchWorkspace** swaps **molecules** per step/final; no step **organism**.                                                                                                                                                       |
| D8      | No **OfferBar** when aside visible.                                                                                                                                                                                                 |
| D9      | Hub: **CalculatorPicker**; links only, no flow hooks.                                                                                                                                                                               |
| D10–D15 | Loaders, content paths, contracts, hooks session, redirects, docs (unchanged).                                                                                                                                                      |
| D16     | **Fewer files** by removing **wrappers** (audit C1, C2, picker layering) — **not** by pasting many modules into one giant file.                                                                                                     |
| D17     | Logic/contracts `parseFlow*` / `estimateFlow*` **unchanged count** (ADR-0001).                                                                                                                                                      |
| D18     | `composeCalculatorBranchTemplate.tsx` + 4 **~8-line** branch template files (URL contract only — **not** duplicated JSX).                                                                                                           |
| D19     | **ESLint caps are hard ceilings** — see below. If merge would exceed cap → **keep a second file with a real job**, never a lint-only shard.                                                                                         |
| D20     | **Forbidden:** `*WorkspaceBody*`, `*WorkspacePicker*` wrapping another molecule, `*PageBody*`, props bags from hooks types in UI (`H2` → use **contracts**).                                                                        |
| D21     | **Organisms compose molecules** (import `OfferLine`, `StepNavigation`, …). **Do not** inline all offer/step code into organism files (audit + caps).                                                                                |
| D22     | **Molecule→molecule** in calculator: allowed **only** for real composition (e.g. `StepScreen` → `OptionGroup` → `StepOptionCards`), **not** thin pass-through wrappers (delete `CalculatorWorkspacePicker`, `OptionCardMain` shim). |

---

## ESLint size ceilings (mandatory)

| Glob                          | `max-lines` | `max-lines-per-function` |
| ----------------------------- | ----------: | -----------------------: |
| `molecules/calculator/**.tsx` |         105 |                      130 |
| `organisms/calculator/**.tsx` |         130 |                      130 |
| `hooks/calculator/**.ts`      |         105 |                       75 |
| `logic/calculator/**.ts`      |         200 |                       70 |

**Phase 7:** every calculator UI/hook file must pass `pnpm run check:light` size
rules — no “split for lint” without a **named job** per file.

---

## Sizing strategy (D16, D19–D22)

| Do                                                                                                 | Don't                                                             |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Delete **wrappers** named in audit (Body, PickWrap, redundant meta)                                | Add a file whose only job is staying under 105 lines              |
| One file = **one sentence** job (skill molecule test)                                              | 4 files that are one component split arbitrarily                  |
| Merge **OptionCardMain** into **CalculatorOptionCard**, **QuantityCardMeta** into **QuantityCard** | Merge OfferPanel + all lines into one 225-line organism           |
| **CalculatorOffer** organism ~60–90 lines: aside chrome + maps children                            | Paste `offerLineGroup` logic into organism                        |
| **BranchWorkspace** ~90–120 lines: context + switch step / final + mount **PromptDialog**          | Paste full `CalculatorStep` (107 lines) + body (87) into one file |
| Hook merges only when **combined ≤ 105** (e.g. clipboard → channels)                               | `navigation + promptAdvance + handlers` in one ~380-line file     |

**Today over cap:** `CalculatorStep.tsx` (107) — fix by **trim** or **split by
job** (e.g. `StepChrome` + `StepFields`), not a useless wrapper.

---

## URL map

| URL                    | Page                            | Template                              | Loader                                 |
| ---------------------- | ------------------------------- | ------------------------------------- | -------------------------------------- |
| `/calculator`          | `calculator/page.tsx`           | `CalculatorHubTemplate`               | `loadCalculatorHub()`                  |
| `/calculator/bathroom` | `bathroom/page.tsx`             | `bathroom/CalculatorBathroomTemplate` | `loadCalculatorBranchPage('bathroom')` |
| …                      | interior / exterior / staircase | thin wrapper each                     | same loader pattern                    |

---

## Target composition (maps audit → end state)

### Hub

`T-Hero` + **CalculatorPicker** (organism: intro + grid of
**CalculatorCategoryCard** + footnote `Button`). **No** PickWrap / PickGrid
split.

### Branch (each step)

```text
Template → composeCalculatorBranchTemplate
  PageHero
  calculatorBranchSession
  CalculatorBranchLayout (molecule)
    CalculatorBranchWorkspace (organism)
      CalculatorStepScreen (molecule) — was CalculatorStep, ≤105
      OR CalculatorFinalScreen (molecule) — merge FinalOffer + drop WorkspaceFinal wrapper
      PromptDialog (molecule, sibling mount)
    CalculatorOffer (organism)
      OfferLineGroup, OfferLine, OfferTotal (molecules — keep files)
```

**vs audit C1/C2:** no `CalculatorWorkspace` + `CalculatorWorkspaceBody`;
**template** owns layout; **two organisms** as siblings (D5).

### File-count goal (realistic)

| Area                 | Now |    Target |     Δ |
| -------------------- | --: | --------: | ----: |
| organisms/calculator |   1 |         3 |    +2 |
| molecules/calculator |  21 | **12–14** | −7..9 |
| hooks/calculator     |  20 | **14–16** | −4..6 |

Not “10 molecules at any cost” — **quality merges** per audit.

---

## DELETE (wrappers & dead code first)

**Wrapper / audit targets:** `CalculatorWorkspaceBody.tsx`,
`calculatorWorkspaceBodyTypes.ts`, `CalculatorWorkspacePicker.tsx`,
`OfferBar.tsx`, `useOfferBarPanelInView.ts`, `useCalculatorFlowBranchNav.ts`,
`OptionCardMain.tsx`, scaffold `.gitkeep` trees.

**After compose wired:** `CalculatorWorkspace.tsx`,
`CalculatorPageTemplate.tsx`, `CalculatorCategoryPicker.tsx` (logic in
**CalculatorPicker**), `calculatorWorkspaceFinal.tsx` (merge into
**CalculatorFinalScreen** or **FinalOffer** with hook lifted to
**BranchWorkspace** per H1).

**Hooks (safe deletes):** `calculatorChannelClipboard.ts` (fold into channels
**if** ≤105), `calculatorFlowClearQuantityFields.ts` (inline into answers module
**if** ≤105).

**Do NOT delete** (stay as molecules inside organisms): `OfferLine.tsx`,
`OfferLineGroup.tsx`, `OfferTotal.tsx`, `OptionGroup.tsx`, `StepNavigation.tsx`,
`calculatorStepOptionCards.tsx`, `QuantityCard.tsx`, `PromptDialog.tsx`,
`ContactChooser.tsx`.

**Logic:** `loadCalculatorPage.ts` after hub/branch loaders green.

---

## MERGE / MOVE (cap-aware)

| Action                          | Result                                                                                           | Cap check                         |
| ------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------- |
| CategoryPicker + PickWrap →     | **CalculatorPicker** organism                                                                    | ≤130                              |
| Workspace shell + body switch → | **CalculatorBranchWorkspace** + delete Body                                                      | organism composes molecules, ≤130 |
| OfferPanel aside shell →        | **CalculatorOffer** organism; **keep** line molecules                                            | organism ≤130                     |
| FinalOffer + FinalWrap          | **CalculatorFinalScreen**; **useCalculatorContactChannels** only on **BranchWorkspace** (fix H1) | mol ≤105                          |
| OptionCardMain                  | into **CalculatorOptionCard**                                                                    | ≤105                              |
| QuantityCardMeta                | into **QuantityCard**                                                                            | ≤105                              |
| CategoryIcon                    | into **CalculatorCategoryCard**                                                                  | ≤105                              |
| Step types                      | **contracts/calculator/** (fix H2), not hook import in UI types file                             | —                                 |
| loadCalculatorPage              | **loadCalculatorHub** + **loadCalculatorBranchPage**                                             | logic ≤200 each                   |
| Optional: motion + stepDom      | **calculatorFlowStepEffects.ts** one file                                                        | must end ≤105 or keep 2 files     |

**Explicitly rejected merges** (would break D19): all-offer-in-one-file,
all-navigation-in-one-file, Workspace+Step+Body in one organism.

---

## TARGET file list

### `content/calculator/`

`calculator-page.json`, `inquiry-calculator-append.json`,
`{branch}/{branch}.json` ×4.

### `app/calculator/`

5× `page.tsx`.

### `logic/calculator/`

Existing parse/build modules + `loadCalculatorHub.ts`,
`loadCalculatorBranchPage.ts` − `loadCalculatorPage.ts`.

### `templates/calculator/`

`CalculatorHubTemplate.tsx`, `composeCalculatorBranchTemplate.tsx`, 4× thin
branch templates.

### `organisms/calculator/` (3)

`CalculatorPicker.tsx`, `CalculatorBranchWorkspace.tsx`, `CalculatorOffer.tsx`.

### `molecules/calculator/` (12–14)

`CalculatorCategoryCard.tsx`, `CalculatorBranchLayout.tsx`,
`CalculatorStepScreen.tsx` (rename/slim from CalculatorStep),
`CalculatorFinalScreen.tsx` (optional name), `OptionGroup.tsx`,
`CalculatorStepOptionCards.tsx`, `CalculatorOptionCard.tsx`, `QuantityCard.tsx`,
`StepNavigation.tsx`, `OfferLineGroup.tsx`, `OfferLine.tsx`, `OfferTotal.tsx`,
`PromptDialog.tsx`, `ContactChooser.tsx` (or final-only inside FinalScreen).

### `hooks/calculator/` (14–16)

`useCalculatorFlow.ts`, `session/calculatorBranchSession.tsx`, `flow/state/*`
(2), `flow/derived/*` (2, no separate LiveEstimate if merged into context ≤105),
`flow/answers/useCalculatorFlowAnswers.ts`,
`flow/navigation/useCalculatorFlowNavigation.ts`,
`flow/navigation/calculatorFlowPromptAdvance.ts` (keep separate if merge >105),
`flow/handlers/useCalculatorFlowHandlers.ts`, `flow/effects/*` (1–2),
`channels/useCalculatorContactChannels.ts`,
`inquiry/calculatorInquiryNavigation.ts`,
`workspace/calculatorResolveStepScreen.ts`.

### `tests/`

+`loadCalculatorHub.test.ts`, +`loadCalculatorBranchPage.test.ts`, +`calculatorBranchContext.test.tsx`;
update paths; no 4× duplicate suites.

---

## TDD phases (abbrev.)

0. Baseline: file counts + audit checklist C1–H2 as **exit criteria** for
   Phase 5.
1. Content paths (tests first).
2. Hub/branch loaders; delete `loadCalculatorPage`.
3. Five routes + pairing.
4. Session + hook deletes; **run ESLint on touched hooks after each merge**.
5. UI: fix **wrappers** (Body, PickWrap) → organisms; **trim/split StepScreen**
   to ≤105; **CalculatorOffer** thin compose; delete OfferBar; contracts types
   for body props.
6. Docs / redirect.
7. `pnpm run check`, vitest, visual, **no file over ESLint cap**, re-export
   audit doc.

---

## Atomic reference

**Hub:** `PageHero` + **CalculatorPicker**.  
**Branch:** `PageHero` + session + layout + **BranchWorkspace** +
**CalculatorOffer** (siblings).

---

## Out of scope

`/final` URL; per-branch UI trees; inquiry molecules (separate audit).
