---
name: atomic-design-ui-logic
description: >-
  Applies Atomic Design levels (atom, molecule, organism, template, page) and a one-way
  Data, Logic, UI flow when creating, porting, moving, refactoring or auditing React/Next.js
  UI, and verifies the result in a real browser instead of trusting file structure alone.
  Use when adding or porting a component or route, changing src/components or src/theme CSS,
  reviewing UI code for layer violations, or when a control looks wrong (no border, no hover,
  unstyled button, classes without CSS). Covers classification, import rules, red-flag scripts,
  project verify and a computed-style visual check.
---

# Atomic Design + UI / Logic / Data

```
Data (content) → Logic (src/site) → Page (app/page.tsx) → Template → Organism → Molecule → Atom
```

UI never reads Data or calls Logic (not even types from `src/site`). Logic never imports React/UI. Shared view-model types live in `src/contracts/` — UI and Logic import types from there only. Contracts import nothing from components, site, app, or hooks. Do not mix Data / Logic / UI (three layers stay separate; contracts are types-only glue). Client behavior lives in `src/hooks/`. Theme is CSS/tokens only.

## Pick a mode

- **Audit** (`reference/audit-workflow.md`): the request is to review, check, find problems or explain why something is wrong. Read-only: it ends with a problem register and fixes nothing.
- **Write** (`reference/write-workflow.md`): the request is to create, port, move, refactor or fix.
- **Ambiguous request:** start with audit, because it changes nothing, then offer to hand the register to write.

The handoff is one-way, audit to write, and only with the user's agreement. Fixes nobody asked for are the hardest kind of change to review.

## Reference (read on demand)

| File                               | Use                                                                                                       |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `reference/components/atom.md`     | Read when placing or judging a single primitive element.                                                  |
| `reference/components/molecule.md` | Read when composing 2–4 atoms into one small job.                                                         |
| `reference/components/organism.md` | Read when building a standalone page block. Also holds the molecule / organism boundary.                  |
| `reference/components/template.md` | Read when arranging organisms into a page skeleton with no copy/logic.                                    |
| `reference/components/page.md`     | Read when wiring loader → template in `page.tsx` / new routes.                                            |
| `reference/write-workflow.md`      | Follow when writing or refactoring: map repo → trace path → todo → verify last → wait for commit OK.      |
| `reference/audit-workflow.md`      | Follow when reviewing existing code: hunt flags → trace to root → problem register → stop, offer handoff. |
| `reference/visual-check.md`        | Follow when a change touches components or theme CSS, in both modes: when it is required, probe, report.  |

## Imports and size limits (single source of truth)

| Layer                           | May import                                                       | May not import                                      | Size                                       |
| ------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------ |
| Atom                            | no other component                                               | molecule, organism, template, `src/site`, `src/app` | ~60 lines                                  |
| Molecule                        | atoms (local `useState` is fine)                                 | organism, template, `src/site`, `src/app`           | ~100 lines                                 |
| Organism                        | atoms, molecules, `src/hooks`                                    | other organisms, template, `src/site`, `src/app`    | ~160 lines                                 |
| Template                        | atoms, molecules, organisms                                      | `src/site`, `src/app`, any hook or state            | ~80 lines (40 is ideal)                    |
| Page (`page.tsx`, `layout.tsx`) | templates, loaders from `src/site`                               | atoms, molecules, organisms                         | `page.tsx` 25 lines, `layout.tsx` 40 lines |
| Logic (`src/site`)              | `content/`, `fs`, other `src/site/*`, types from `src/contracts` | React, components, hooks, theme, `src/app`          | —                                          |
| Data (`content/`)               | text, numbers, URLs                                              | logic, JSX                                          | —                                          |
| Contracts (`src/contracts`)     | types (+ pure session helpers, no I/O)                           | components, site, app, hooks, theme                 | —                                          |
| Hooks (`src/hooks`)             | client behavior; types from `src/contracts`                      | `src/site`, reading Data                            | —                                          |

Component sizes are guidance (no blank lines or comments counted): a file over the guide is a reason to ask whether it does two jobs, not an automatic failure. The page and layout limits are counted with `wc -l` and enforced by `scan-red-flags.sh`.

## Forbidden (project red flags)

- Bulgarian copy in `.tsx` — only in `content/*.json`.
- In components/hooks: `fs` / `node:fs`, direct `content/` imports, `process.env`, data `fetch` (except via page/API door + hook that does not import Logic).
- `*PageBody*` under organisms/.
- New “universal” component with more than **5 props or variants** before the **third** use.
- Barrel `index.ts` under components; circular imports.
- Organism importing another organism.

**`fs` / `content`:** Node filesystem APIs and the Data folder. Only Logic (`src/site`, typically `readContentJson`) may read files from disk or import JSON from `content/`. UI must receive ready props from the page.

## Calculator (this repo)

`/calculator` = thin `page.tsx` → `loadCalculatorPage` → `CalculatorPageTemplate` → calculator organisms/molecules + hooks. Copy under `content/calculator-page.json` and `content/calculator/`. Types/flow helpers in `src/contracts/calculator/`. No estimate Logic imported into the client bundle — use a server action door under `app/`.

## Scripts

Paths are hard-coded for this repo's layout; adjust `check-structure.sh` if the layout differs.

| Script                                 | Use                                                                                                                              |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `scripts/check-structure.sh [root]`    | Confirm expected folders exist; run at start of write/audit.                                                                     |
| `scripts/scan-red-flags.sh [root]`     | Find PageBody, Cyrillic in components, barrels, theme TS, UI→fs/content, fat page/layout; run in audit and before closing todos. |
| `scripts/run-project-verify.sh [root]` | Run `npm run check` or fallback typecheck/lint/arch/build; the last automated step.                                              |

None of these scripts can tell how a page looks. A button whose classes have no CSS passes all three. That gap is what `reference/visual-check.md` closes.

## Hard stop

The final todo closes only when all of these hold:

1. Structure, red-flag and project-verify scripts are green.
2. The result matches the planned layer and import direction (manual check).
3. The visual check has exactly one recorded state:
   - `pass`: the probe ran and its issues are empty or each one is explained;
   - `n/a — <reason>`: the diff is only in `content/`, `src/site/` or `src/hooks/` and touches no markup, types or docs;
   - `NOT VERIFIED — <reason>`: no browser tool, no dev server, or no route to open.
4. The user explicitly approved the commit. Never commit without it.

With `NOT VERIFIED`, say so in the first line of the report and do not call the work done or successful. The scripts above would have said "success" for a button with no border, so a green script run is not evidence about appearance.
