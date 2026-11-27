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
  actions.
- **SummaryBoard** — smaller right block: live or final summary lines and
  totals.

## Molecules

- **AnswerCard** — one selectable option; optional description, status, and
  quantity slots (choice / toggle / quantity).
- **SummaryRow** — one summary row (label + amount or status).
- **DecisionDialog** — binary Yes/No dialog after a valid advance when JSON
  prompt conditions match.
- **SummaryBar** — mobile-only shortcut bar to jump to SummaryBoard when it is
  off-screen.

## Atoms

- **StepProgress** — progress strip (n/N) on QuestionBoard.
- **SelectionBox** — clickable selection surface inside AnswerCard.
- **StatusBadge** — offer / site-visit / line-status label.
- **QuantityInput** — quantity field slot inside AnswerCard.
- **StepButton** — step actions (back, continue, escape, final), picker
  choices, DecisionDialog answers, and SummaryBar jump.

## How they compose

- **QuestionBoard** contains **StepProgress**, **AnswerCard**, and
  **StepButton** (back, continue, escape, and final step actions).
- **AnswerCard** contains **SelectionBox**, **StatusBadge**, and
  **QuantityInput**.
- **SummaryBoard** contains **SummaryRow** and **StatusBadge**.
- Outside the standard step flow: **DecisionDialog** (binary decision) and
  **SummaryBar** (mobile jump to SummaryBoard).

## Notes

- Required-field validation/nudge lives as state/feedback inside QuestionBoard /
  AnswerCard — not a separate component.
- DecisionDialog is a separate Yes/No question, not the required-field check.
- No separate mobile QuestionBoard; the same QuestionBoard stacks above
  SummaryBoard on small screens.
- Do not invent per-branch component copies (no ×4 UI).
