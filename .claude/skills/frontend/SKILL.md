---
name: frontend
description: >-
  Use when adding, porting, moving, refactoring, or auditing React/Next.js UI
  in this repo, changing src/ui/components or src/ui/CSS, reviewing layer or
  import violations, naming or editing design tokens, or when a control looks
  wrong (no border, no hover, unstyled button, classes with no CSS).
paths:
  - "src/ui/**"
  - "src/app/**"
---

# Frontend

Data (`content/`) → Logic (`src/logic`) → page → template → organism → molecule → atom.
UI imports `src/contracts` only. Layer and import rules:
[ARCHITECTURE.md](../../../ARCHITECTURE.md). Size caps:
[docs/reference/gates.md](../../../docs/reference/gates.md) section 3.
Look and inventory: [DESIGN-SYSTEM.md](../../../DESIGN-SYSTEM.md).

Read-only patterns: `assets/blueprint/` (never compiled or imported by product code).

| Path                      | Role                                                          |
| ------------------------- | ------------------------------------------------------------- |
| `ui/`                     | `Atom`, `Molecule`, `Organism`, `Template`, `page`, `useHook` |
| `motion/scrollReveal.tsx` | Client motion / scroll pattern                                |
| `contracts/viewModel.ts`  | View-model types                                              |
| `logic/loader.ts`         | Loader + parser shape                                         |
| `content/example.json`    | Data JSON shape                                               |
| `css/component.css`       | Semantic tokens + breakpoints                                 |
| `test/loader.test.ts`     | Loader test pattern                                           |

Blueprint map only — not a mirror of `src/`.

## Decision protocol

1. Run `.claude/skills/frontend/scripts/find-existing.sh <keyword>`. If it exists, reuse or extend it.
2. If nothing matches, but a blueprint file fits, copy its shape from that pattern.
3. If neither exists, decide the pattern yourself from `DESIGN-SYSTEM.md` and `ARCHITECTURE.md`, and record the choice in the plan. Never ask the owner a technical question (`AGENTS.md`).
4. Never ask which component or token to use; look it up with `find-existing.sh`.

## Hard rules

- Bulgarian copy only in `content/*.json`.
- No `fs`, `content/` imports, or `process.env` in components or hooks. Page data
  reads belong in `src/logic` loaders only; user mutations (e.g. form POST via
  `fetch` in `useInquiryForm`) belong in `src/ui/hooks/`, not in components.
- No `*PageBody*` under organisms, no component barrels, no organism importing an organism.
- No new universal component with more than 5 props or variants before the third use.
- Site CSS and TSX read semantic tokens only. Naming and tiers: [reference/tokens.md](reference/tokens.md).

## If you do this, read that

| You are                                           | Read                                                                           |
| ------------------------------------------------- | ------------------------------------------------------------------------------ |
| Reviewing, or the request is ambiguous            | [reference/workflows/audit-workflow.md](reference/workflows/audit-workflow.md) |
| Creating, porting, moving, refactoring, or fixing | [reference/workflows/write-workflow.md](reference/workflows/write-workflow.md) |
| Judging one primitive                             | [reference/atomic/atom.md](reference/atomic/atom.md)                           |
| Composing 2–4 atoms                               | [reference/atomic/molecule.md](reference/atomic/molecule.md)                   |
| Building a standalone block                       | [reference/atomic/organism.md](reference/atomic/organism.md)                   |
| Arranging organisms, no copy                      | [reference/atomic/template.md](reference/atomic/template.md)                   |
| Wiring a route                                    | [reference/atomic/page.md](reference/atomic/page.md)                           |
| Touching components or CSS                        | [reference/workflows/visual-check.md](reference/workflows/visual-check.md)     |
| Adding or renaming a token                        | [reference/tokens.md](reference/tokens.md)                                     |

Ambiguous requests start at audit. It changes nothing. Move to write only after
the user agrees.

## Scripts

Run from the repo root.

| Script                                                  | When                                                         |
| ------------------------------------------------------- | ------------------------------------------------------------ |
| `.claude/skills/frontend/scripts/find-existing.sh`      | Before adding UI; locate real atoms/CSS/loaders/Data         |
| `.claude/skills/frontend/scripts/check-structure.sh`    | Start of write or audit                                      |
| `.claude/skills/frontend/scripts/scan-red-flags.sh`     | During audit, and before the last todo                       |
| `.claude/skills/frontend/scripts/run-project-verify.sh` | Last automated step (`pnpm run check:commit` when it exists) |

A green script run is not evidence about appearance.

## Hard stop

The last todo closes only when all of these hold:

1. The four scripts in the Scripts table above are green.
2. The result matches the layer and import direction in ARCHITECTURE.md.
3. Visual check recorded exactly one state: `pass` (probe ran; issues empty or each explained); `n/a — <reason>` (diff only in `content/`, `src/logic/`, or `src/ui/hooks/`, and it touches no markup, types, or docs); `NOT VERIFIED — <reason>` (no browser tool, no dev server, or no route).
4. The user explicitly approved the commit.

With `NOT VERIFIED`, say so in the first line of the report. Do not call the work done.
