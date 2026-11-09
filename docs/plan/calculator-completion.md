---
kind: runbook
id: calculator-completion
title: Calculator — completion plan (agent execution)
status: active
created: 2026-11-08
updated: 2026-11-09
owner: human
related:
  - ../reference/calculator-contact-channels.md
  - ../../ARCHITECTURE.md
  - ../../UI-LOGIC-DATA.md
  - ../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md
  - calculator-shared-stack-optimization-checklist.md
  - calculator-shared-stack-optimization-plan.md
  - archive/content-folder-layout-refactor.md
---

# Calculator — completion plan (agent execution)

Execution checklist for agents. **No imports from or paths into `calculator-kit/`** — that folder is local scratch and will be removed; shipped truth is `content/`, `src/`, and this repo’s `docs/`.

## Structural policy (ADR-0001)

- **One shared stack** for all branches — no `src/hooks/calculator/interior/` (or similar per-branch UI trees).
- **Data-first** — finish a branch in `content/calculator/{branch}.json` + tests before enabling it in the picker.
- **TS only when needed** — new `site/` / `contracts/` / UI code for a new option **kind** or estimate rule, not for copy-only differences.
- ESLint folder caps: [ADR-0001](../decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md), [eslint-size-limits.md](../standards/eslint-size-limits.md).
- Optimization execution status: [calculator-shared-stack-optimization-checklist.md](calculator-shared-stack-optimization-checklist.md).

## QA / TDD (owner-reported bugs)

Before fixing calculator UX or estimate behavior: add a **failing** test in `tests/site/calculator/bathroomRegression.test.ts` (or extend `tests/contracts/calculator/*` for pure logic). Use `bathroomFlowHarness.ts` for real `bathroom.json` + catalog. Run `pnpm exec vitest run tests/site/calculator tests/contracts/calculator`.

## Owner decisions (2026-11-08)

| ID       | Decision                                                                                                        |
| -------- | --------------------------------------------------------------------------------------------------------------- |
| Q2a/b    | Closed: T04 = 35 €/m²; premium + F02 on band area 15/25/40.                                                     |
| Q22      | „Друго“ → final; priority badge on offer — copy below; **not implemented**.                                     |
| Q12b     | **No** Archive / legacy repo reads. Expand branch JSON in `content/calculator/` from owner-approved specs only. |
| Q7       | Owner adds SVGs to `public/media/icons/`; `CategoryIcon` placeholders until then.                               |
| Q9 email | Deferred until business email in env. Phone: `NEXT_PUBLIC_CONTACT_PHONE` now.                                   |
| Q21      | Wire-ready photo control + mock; no server upload in v1.                                                        |
| Nav      | **Done:** `/calculator` in `content/navigation.json`.                                                           |

### Q22 — priority badge copy (record only)

> **Приоритетен преглед:** Благодарим ви, че отделихте време — заявката ви се разглежда с приоритет.

Implement in JSON (`finalBg` or page copy), not hardcoded in TSX.

---

## Where to look (no kit)

| Area                 | Location                                                      |
| -------------------- | ------------------------------------------------------------- |
| Flow data            | `content/calculator/*.json`, `content/calculator-page.json`   |
| Contact channel spec | `docs/reference/calculator-contact-channels.md`               |
| Engine               | `src/contracts/calculator/estimateFlow*.ts`                   |
| Parse / load         | `src/site/calculator/*`                                       |
| UI                   | `src/components/**/calculator/`, `src/hooks/calculator/`      |
| Theme                | `src/theme/site/calculator.css`, `src/theme/tokens/scale.css` |
| Inquiry hand-off     | `src/contracts/inquiry/calculatorHandoff.ts` → `/contacts`    |
| Tests                | `tests/site/calculator/`, `tests/contracts/calculator/`       |

---

## Done (repo)

- `/calculator` route, loader, template, workspace; nav link live.
- **Bathroom** flow in `content/calculator/bathroom.json` end-to-end; inquiry recompute.
- Catalog bands, P11 premium, debris prompt, P13 stairs in engine.
- OfferBar, PromptDialog, final → contacts hand-off.
- **`src/` has zero references to calculator-kit.**
- Calculator **CSS** shipped: `calculator.css` + scale tokens imported from `globals.css`. Further CSS only when new organisms land (e.g. ContactChooser).

---

## Agent task order (follow this file)

### Step 1 — T10 Final channels (Q9)

Research: `docs/reference/calculator-contact-channels.md`.

- Contracts: WA / `tel` / Viber URL + clipboard helpers.
- Content: channel button labels.
- Organism: channel row on final screen (keep existing inquiry CTA).
- Tests: URL encoding, E.164 edge cases.
- Device QA per checklist in reference doc.

### Step 2 — Q21 Photos (wire-ready)

- Replace `photosHintBg`-only with a **button** + handler (mock: WA with photo hint or clipboard).
- Share module with Step 1; no upload API.

### Step 3 — Q22 Priority badge

- Rule: when to show (e.g. `routesToFinal` / inspection-heavy finals — confirm in code comments from owner table).
- Badge in `OfferPanel` / final offer UI.

### Step 4 — Q7 Icons

- Owner drops SVGs; verify `CategoryIcon` loads them.

### Step 5 — Branch flows (Q12b)

- Fill `interior.json`, `exterior.json`, `staircase.json` from owner tables (in repo docs or direct JSON edits).
- Enable categories in UI when each branch is content-complete.

### Step 6 — Ship gate

- `pnpm run check`
- Browser bathroom E2E
- VAT (Q8) — owner only

---

## Out of scope

- Legacy project / Archive extraction.
- VAT before owner Q8.
- Business email channel before env is set.
