# Write workflow — when you write code

Use for new functionality, refactor, porting, or moving components. Do not jump into code before you have a map of the repo.

## 1. Look at structure first

1. Open the tree: `content/`, `src/app/`, `src/ui/components/{atoms,molecules,organisms,templates}/`, `src/logic/`, `src/ui/hooks/`, `src/ui/CSS/`.
2. Confirm where Data / Logic / UI / Page live in **this** repo (names may vary slightly — find equivalents).
3. Run `.cursor/skills/frontend/scripts/check-structure.sh` from the repo root (verifies `content/`, `src/app/`, component levels, `src/logic/`, hooks, CSS; if folders are missing, record what is missing before you write).

## 2. Trace the business path (atom → page or reverse)

1. Pick the affected UI element or route.
2. Trace imports **up or down** until you see the full chain:
   `content → logic/loader → page.tsx → template → organism → molecule → atom` (+ hook if any).
3. Record where files are grouped (e.g. `organisms/contacts/`, not a flat dump).
4. Open the matching level file in `reference/atomic/` before you decide the level. Imports: `ARCHITECTURE.md`. Function limits: `docs/reference/gates.md` section 3.
5. Decide if visual check is mandatory (`reference/workflows/visual-check.md` §1). On refactor, run the probe on the route **now**, before changes, and save the result.

## 3. To-do list (hold context)

Create a todo with concrete steps. Example shape:

1. Classify level / target file path
2. Change/create files (do not change appearance or copy unless requested)
3. Update all imports
4. … (intermediate steps per task)
5. **Visual check** (if mandatory — `reference/workflows/visual-check.md`)
6. **Final step (mandatory):** project linters/scripts + skill scripts below

Appearance is proven with visual check, not assumed: scripts do not see it.

## 4. Execution

Follow the todo in order. Do not mark a step done before it is done.

## 5. Final step — verification (always)

1. `.cursor/skills/frontend/scripts/scan-red-flags.sh` — antipatterns.
2. `.cursor/skills/frontend/scripts/run-project-verify.sh` — `check` / `lint` / `arch` / `typecheck` / `build`, whatever exists.
3. Manually: does the result match structure and the planned work? (level, import direction, no PageBody, data flows top-down.)
4. Visual check with exactly one state: `pass`, `n/a — reason`, or `NOT VERIFIED — reason` (format: `reference/workflows/visual-check.md` §7).
5. Only then close the last todo. With `NOT VERIFIED`, the report starts with that and does not say “done” or “success”.
6. **Stop.** Wait for explicit consent before commit.

## Do not

- Commit without consent.
- Weaken lint/arch rules or the probe so things “pass”.
- Skip the final verification.
- Say “done” with `NOT VERIFIED`.
