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

- **BranchTemplate** — assembles branch page blocks; no state, no copy.
- **HubTemplate** — assembles hub blocks; no state, no copy.

## Organisms

- **PageHero** — page title band on hub and branch pages.
- **BranchPicker** — hub-only block to choose one of four branches (Button
  atoms).
- **StepCard** — large left block: progress, question, answers, back/continue.
- **Summary** — smaller right block: live/final summary lines and totals.

## Molecules

- **StepAnswer** — one selectable option; optional description, Badge, and
  NumberField slots (choice / toggle / quantity).
- **SummaryLine** — one summary row (label + amount or status).
- **PromptDialog** — Yes/No dialog after a valid advance when JSON prompt
  conditions match.
- **OfferBar** — mobile-only shortcut bar to jump to Summary when it is
  off-screen.

## Atoms

- **ProgressBar** — n/N segments on StepCard.
- **OptionButton** — clickable surface of a StepAnswer.
- **Badge** — offer/visit (or line status) label.
- **NumberField** — quantity input slot in StepAnswer.
- **Button** — back, continue, escape, prompt Yes/No, final Summary actions,
  picker choices, and OfferBar jump.

## Notes

- Required-field validation/nudge lives as state/feedback inside StepCard /
  StepAnswer — not a separate component.
- Prompt is a separate Yes/No question, not the required-field check.
- No separate mobile StepCard; the same StepCard stacks above Summary on small
  screens.
- Do not invent per-branch component copies (no ×4 UI).
