---
kind: standard
id: calculator-target-ui-rebuild
title: "Calculator target UI rebuild — plan"
status: active
created: 2026-11-27
updated: 2026-12-06
owner: human
related:
  - STATE.md
  - system-design.md
  - calculator-ui-inventory.md
  - ../../ARCHITECTURE.md
  - ../../DESIGN-SYSTEM.md
---

## Calculator target UI rebuild — plan

Status: agreed with owner (2026-11-27); vocabulary re-confirmed 2026-12-06.
Inventory names: [calculator-ui-inventory.md](calculator-ui-inventory.md)
(PR #37). Rules: `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`,
`.cursor/skills/frontend/SKILL.md`, calculator Start lint caps.

Decisions and audit map: [STATE.md](STATE.md). Design chapters:
[system-design.md](system-design.md).

## Goal

One shared UI for all four branches. Data differs only in
`content/calculator/{bathroom,interior,exterior,staircase}.json`.

- Hub: `<calculator>/` — picker only; its job ends with the tile click.
- Branches: `<calculator>/{bathroom,interior,exterior,staircase}` — each
  standalone; first vertical is **bathroom** only.
- Final screen is a state of the branch flow; The Hook hands off to
  `<contacts>`. Delivery is deep links; no POST.
- Persistence (`localStorage`, 7-day TTL), back semantics, and the nav reset
  are core behavior, not a mobile extra.
- Do not build mobile gestures until the inventory (atoms → page) works like
  today's product under the new names and route shape.
- Lint ratchet applies the whole time; over-cap files go to `OVERCAP.md`.

---

## Component inventory (owner-fixed vocabulary)

These names are the contract for the rebuild. Nothing may be renamed,
merged, or replaced by current-code names. Today's files are the starting
implementations and are mapped onto these names (GLOSSARY-MAP, STATE §6.2).

### Atoms

| Atom              | Does                                                                                                            | Used by                                                 |
| ----------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **Button**        | Existing site pill, reused. `primary` = CTA (Continue, The Hook, restart); `secondary` = Back; `text` = escape. | QuestionBoard, DecisionDialog, SummaryBoard, SummaryBar |
| **BranchButton**  | Square picker tile button (as today); new atom.                                                                 | BranchPick                                              |
| **BranchIcon**    | Icon image inside the tile (PNG with CSS fallback).                                                             | BranchPick                                              |
| **SelectionBox**  | Clickable selection surface for one option.                                                                     | ChoiceCard, QuantityCard                                |
| **StatusBadge**   | Offer / site-visit / line status label.                                                                         | ChoiceCard, QuantityCard, SummaryRow                    |
| **QuantityInput** | Numeric quantity field + unit affordance.                                                                       | QuantityCard                                            |
| **ProgressStrip** | Segment strip (done / current / upcoming).                                                                      | ProgressBar                                             |
| **StepIndex**     | Numeric label **n/N** only.                                                                                     | ProgressBar                                             |
| **StepTitle**     | Step question or title (copy via props).                                                                        | QuestionBoard                                           |
| **GroupTitle**    | One group heading; required-group helper under title only.                                                      | QuestionBoard                                           |

Atoms import no other components. `DecisionDialog` uses the same `Button`
atom (`primary` = Yes, `secondary` = No); there is no separate dialog button
and no size variant — checked in the current `PromptDialog`.

### Molecules

| Molecule           | Contains                                                  | Does                                                    |
| ------------------ | --------------------------------------------------------- | ------------------------------------------------------- |
| **BranchPick**     | BranchButton + BranchIcon + title/description             | One category tile on the hub.                           |
| **ProgressBar**    | ProgressStrip + StepIndex                                 | Segment strip and **n/N** only.                         |
| **ChoiceCard**     | SelectionBox + StatusBadge? + title/description via props | Choice or toggle row; no QuantityInput.                 |
| **QuantityCard**   | SelectionBox + QuantityInput + StatusBadge? + copy        | Quantity row; invalid-quantity message here.            |
| **SummaryRow**     | StatusBadge? + label/amount text                          | One line in the Summary.                                |
| **DecisionDialog** | Button ×2 (Yes = primary, No = secondary)                 | Large centered binary dialog; outside click = No.       |
| **SummaryBar**     | Button + total text                                       | Top sticky jump to SummaryBoard while it is off-screen. |

Molecules import atoms only (no molecule→molecule).

### Organisms

| Organism          | Contains                                                                                                                                                                                   | Does                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| **PageHero**      | (existing shared pattern; text via props)                                                                                                                                                  | Title band on hub and branch pages.                |
| **BranchPicker**  | BranchPick ×4                                                                                                                                                                              | Hub-only: choose a branch.                         |
| **QuestionBoard** | ProgressBar, StepTitle, GroupTitle(s), ChoiceCard / QuantityCard, Button (escape, back, continue), DecisionDialog when open                                                                | Left block: progress, titles, answers, navigation. |
| **SummaryBoard**  | SummaryRow(s), StatusBadge, final Buttons (The Hook, restart), SummaryBar when shown; channel block in final actions (WhatsApp / Viber / phone, missing-app message, desktop phone bubble) | Live and final Summary; The Hook handoff.          |

Organisms import atoms + molecules + hooks. No organism→organism imports —
templates compose them.

### Templates

| Template           | Composes                                | Does                                                                |
| ------------------ | --------------------------------------- | ------------------------------------------------------------------- |
| **PickerTemplate** | PageHero + BranchPicker                 | Hub picker page; no state, no copy.                                 |
| **BranchTemplate** | PageHero + QuestionBoard + SummaryBoard | Branch page; DecisionDialog and SummaryBar as siblings when active. |

## Rebuild order

See [STATE.md](STATE.md) §7. Phase 0 (docs lock) is complete when this file,
`system-design.md`, and glossary entries match STATE.
