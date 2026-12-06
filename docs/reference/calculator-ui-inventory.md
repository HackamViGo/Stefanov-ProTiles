---
kind: standard
id: calculator-ui-inventory
title: "Calculator UI inventory (target Atomic Design)"
status: active
created: 2026-11-27
updated: 2026-11-27
owner: human
related:
  - ../../ARCHITECTURE.md
  - ../../DESIGN-SYSTEM.md
  - ../standards/calculator-conformance.md
  - STATE.md
  - system-design.md
  - calculator-target-ui-rebuild.md
---

## Calculator UI inventory (target Atomic Design)

Agreed **target** Atomic Design inventory for the calculator — planning names,
not necessarily current code symbols. One shared UI serves all four branches;
only Data differs under
`content/calculator/{bathroom,interior,exterior,staircase}.json`. The hub is a
separate page.

For routes and layer rules, see [ARCHITECTURE.md](../../ARCHITECTURE.md). For
how the UI looks **today**, see [DESIGN-SYSTEM.md](../../DESIGN-SYSTEM.md).
Acceptance checks:
[calculator-conformance.md](../standards/calculator-conformance.md).

## Routes

- `<calculator>/` — hub picker only.
- `<calculator>/bathroom` — standalone bathroom branch page.
- `<calculator>/interior` — standalone interior branch page.
- `<calculator>/exterior` — standalone exterior branch page.
- `<calculator>/staircase` — standalone staircase branch page.

## Templates

- **PickerTemplate** — assembles the hub picker page; no state, no copy.
- **BranchTemplate** — assembles a branch page; no state, no copy.

## Organisms

- **PageHero** — page title band on hub and branch pages.
- **BranchPicker** — hub-only block to choose one of four branches.
- **QuestionBoard** — large left block: progress, question, answers, and step
  actions (escape, back, continue).
- **SummaryBoard** — smaller right block: live or final summary; on final also
  The Hook and new-calculation actions (handoff to `<contacts>` as today).

## Molecules

- **AnswerCard** — one selectable option; optional description, status, and
  quantity slots (choice / toggle / quantity).
- **SummaryRow** — one summary row (label + amount or status).
- **DecisionDialog** — large centered Yes/No dialog after a valid advance when
  JSON prompt conditions match; click outside counts as No.
- **SummaryBar** — mobile-only shortcut bar to jump to SummaryBoard when it is
  off-screen.

## Atoms

- **StepProgress** — progress strip (n/N) on QuestionBoard.
- **SelectionBox** — clickable selection surface inside AnswerCard.
- **StatusBadge** — offer / site-visit / line-status label.
- **QuantityInput** — quantity field slot inside AnswerCard.
- **Button** — shared action control (back, continue, escape, The Hook, new
  calculation, picker choices, DecisionDialog Yes/No, SummaryBar jump). Not a
  step-only atom.

## How they compose

- **QuestionBoard** contains **StepProgress**, **AnswerCard**, and **Button**
  (escape above back/continue, especially on mobile).
- **AnswerCard** contains **SelectionBox**, **StatusBadge**, and
  **QuantityInput**.
- **SummaryBoard** contains **SummaryRow**, **StatusBadge**, and on final
  **Button** (The Hook / new calculation).
- Outside the standard step flow: **DecisionDialog** (binary decision) and
  **SummaryBar** (mobile jump to SummaryBoard).
- **PickerTemplate** composes PageHero + BranchPicker.
- **BranchTemplate** composes PageHero + QuestionBoard + SummaryBoard, with
  DecisionDialog and SummaryBar as template siblings when active (no
  organism→organism imports).

## Product rules (agreed)

- **Required-group miss (desktop + mobile):** group title turns red; helper
  text sits only under the group title — not under every AnswerCard.
- **Mobile extras (later phase):** soft red edge pulse on QuestionBoard + light
  vibration when the platform supports it (iOS may no-op).
- **`prefers-reduced-motion` / assistive path:** keep text + buttons; do not
  rely on flash or swipe alone.
- **auto-advance:** remains on desktop and mobile.
- **Final screen:** keep current product shape; SummaryBoard owns final CTAs and
  contacts handoff. Contact channel buttons on `<contacts>` are out of this
  inventory.
- **Progress while in a branch:** keep answers across steps (storage allowed).
  Leaving the branch clears history. Back from step 1 toward hub asks confirm
  (“progress will be lost?”). Handoff to contacts keeps today’s transfer.
- **Swipe (later phase, mobile only):** long horizontal gesture; active zones
  about 40% left and right of center; about 5% edge reserved for chrome/menu;
  no desktop swipe; same validation gate as Continue; disabled while
  DecisionDialog is open.
- **No ×4 UI:** one shared component set; branch Data differs only.

## Notes

- DecisionDialog is a separate Yes/No question, not the required-field check.
- No separate mobile QuestionBoard; the same QuestionBoard stacks above
  SummaryBoard on small screens.
- Inventory names are the target vocabulary; rebuild order and TDD stages live
  in [calculator-target-ui-rebuild.md](calculator-target-ui-rebuild.md).
