# Audit workflow — critical analysis of written code

Use when reviewing existing code, hunting Atomic Design / layer violations, or validating someone else’s change. This is the **opposite** of write: you do not build first — you **disassemble and accuse with evidence**.

Audit is read-only. It ends with an issue register and stops. Move to `write-workflow.md` only when the user asks, because unsolicited fixes are the hardest to review.

## 1. Start from what is suspicious, not what looks fine

1. Run `.cursor/skills/frontend/scripts/scan-red-flags.sh` and `.cursor/skills/frontend/scripts/check-structure.sh`.
2. Collect more signals: `*PageBody*`, Cyrillic in `.tsx`, stray `src/theme/**/*.ts`, barrel `index.ts`, `fs`/`content/` imports in UI, fat `page.tsx`, forms in `atoms/`/`molecules/`.
3. If the audit touches UI components or theme CSS, run the probe from `reference/workflows/visual-check.md` on routes for suspicious files. Scripts cannot see appearance.
4. Each finding = one suspect file.

## 2. Trace every suspect file to the root

For each suspect:

1. Open the file. Classify the real level per `reference/atomic/*` (not by folder name).
2. Trace imports **up** (who uses it) and **down** (what it calls), to page / loader / content or to a cycle.
3. Record: symptom → root cause → broken rule (level, direction, Data/Logic/UI).

Do not stop at the first symptom (“wrong folder”) — reach why it is there (PageBody layer, self-loading, leaked copy, etc.).

For a probe finding (e.g. `dead-class:price-catalog-row`) the root is: which class has no rule → which component uses it → which `src/ui/CSS/**` file should own the rule.

## 3. Issue register

Table or list. For each problem:

| #   | File | Symptom | Root | Rule                 | Severity     |
| --- | ---- | ------- | ---- | -------------------- | ------------ |
| 1   | …    | …       | …    | atom/import/visual/… | high/med/low |

No duplicates. Group related findings under one root when it is the same defect.

The last row of the register is visual check state: `visual: pass`, `visual: n/a — reason`, or `visual: NOT VERIFIED — reason`. Without a probe run, do not claim UI is fine.

## 4. Stop and propose handoff

1. Show the register and stop. Do not mark anything “fixed”: audit does not fix.
2. Ask whether to switch to `reference/workflows/write-workflow.md` with this register as input (each row becomes a todo step; checks and visual check happen there).

## Do not

- Say “looks ok” without tracing to root.
- Silent exceptions (muted lint) instead of a fix.
- Fixes without consent.
- Commit without consent.
