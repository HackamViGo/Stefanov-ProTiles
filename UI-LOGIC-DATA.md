---
kind: standard
id: ui-logic-data
title: "UI, Logic, and Data — how the split is understood"
status: draft
created: 2026-11-03
updated: 2026-11-04
owner: human
related:
  - DESIGN-SYSTEM.md
  - TREE.md
  - project.config.json
  - .dependency-cruiser.mjs
  - src/app/page.tsx
  - src/app/design/page.tsx
  - src/site/marketing/loadHomePage.ts
  - src/site/marketing/assembleHomePageViewModel.ts
  - src/site/marketing/parseHomeData.ts
  - src/site/shared/readContentJson.ts
  - src/site/calculator/index.ts
  - src/site/inquiry/index.ts
  - content/home.json
  - content/navigation.json
---

# UI, Logic, and Data

How the split is understood. Screen appearance is in `DESIGN-SYSTEM.md`. Folders are in `TREE.md`.

## The three columns

| Column | What it holds                        | Where it lives                                                    |
| ------ | ------------------------------------ | ----------------------------------------------------------------- |
| UI     | What is visible and how it assembles | `src/theme/`, `src/components/`, `src/app/`, `tailwind.config.ts` |
| Logic  | Rules and actions                    | `src/site/calculator/`, `src/site/inquiry/`                       |
| Data   | Texts, photos, prices, questions     | `content/*.json`                                                  |

The five levels (atom, molecule, organism, template, page) exist only inside UI.

## Why Data is separate

Services, projects, prices, and calculator questions change without touching a button, a card, or the header. That is why they are files:

- `content/services.json`
- `content/projects.json`
- `content/pricelist.json`
- `content/calculator/bathroom.json`, `interior.json`, `exterior.json`, `staircase.json`

The price page and the calculator read the same price list. A total is not written inside a component.

## Why Logic is not a screen level

`src/site/calculator/` calculates: which step is next, when a site-visit or quote flag is set, and what the indicative total is. This is tested without buttons and without a theme.

`src/site/inquiry/` checks the fields and sends the inquiry. Personal data and mail access live there. They do not enter an atom or a card.

The calculator screen and the form screen stay UI. For now those two pages are placeholders. Their shell is described last.

`src/app/api/inquiry/route.ts` is a door to Logic. There are no rules inside it.

## Direction

The page is the seam. It reads Data, calls Logic, and fills the template.

Logic reads Data and does not paint a screen.

An atom, molecule, organism, and template do not read Data and do not call Logic. The button does not know the price. The card does not send email.
