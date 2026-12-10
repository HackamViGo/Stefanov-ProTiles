# Agent roles after Superpowers — design

Short design (a small change: documents only).

## Intent

The owner wants the site finished within a week. Claude leads the project:
it talks with the owner, writes the spec and the plan, and drives the plan's
tasks. Who writes the code is a replaceable part. The expensive model is not
spent on routine work. Everything is replaceable except Claude as the lead.

## Goals

- One lead (the main Claude session) and per-task writers chosen by model.
- The model for each role is named in one place (`CLAUDE.md`), so a swap is
  one line.
- `AGENTS.md`, `CLAUDE.md` and `.cursorrules` describe this and nothing older.
- The owner gets plain, blunt answers from every agent.

## Non-goals

- No new scripts or wrappers. No edits to the vendored skills.
- Cursor is not part of the process. Its hooks stay, because
  `.claude/hooks/guard.mjs` and `scripts/checks/gate-adr.ts` use
  `.cursor/hooks/lib/rules.mjs`.
- Gates and hooks stay as they are.

## Anti-goals

- A process bigger than the product. If a rule does not help finish a page,
  it does not go in.

## Approaches

- **A. A `write-task` script with a writer switch** (cursor, sonnet, haiku).
  Uses the Cursor subscription, but costs a day or two to build and test.
- **B. Built into Superpowers (picked).** `subagent-driven-development`
  already dispatches one implementer per task with an explicit model. Nothing
  to build.
- **C. B plus Cursor for big mechanical tasks.** Two paths to maintain; not
  worth it for two weeks.

The owner picked B: the cost problem is solved by choosing the model, not by
Cursor.

## Roles

| Role | Who | Does |
|------|-----|------|
| Lead | the main session (Opus by default) | brainstorming with the owner, spec, plan, dispatch, review decisions, commits to `dev` |
| Implementer | subagent per plan task | Haiku: mechanical, 1-2 files, code given in the plan. Sonnet: everything else |
| Task reviewer | subagent | Sonnet |
| Final branch review | subagent | Opus |
| Fix loop | per `subagent-driven-development` | escalates Haiku → Sonnet → the lead fixes it |
| `repo-scout`, `researcher` | subagents | unchanged, Haiku |

## Changes

- `AGENTS.md`:
  - Scope: "every agent", without Claude/Cursor split.
  - "When a task fails" becomes the model ladder above.
  - New section "Talking to the owner" after "Language" (verdict first, say
    it at once, real names, disagree when he is wrong, own mistakes too, one
    recommendation).
  - Drop Cursor-only wording (`rg` (Cursor), `.cursorrules` in sources of
    truth).
- `CLAUDE.md`: "Workflow" names the lead and points to a new "Models" table
  (the roles table above). "Cursor writes the code" goes.
- `.cursorrules`: shrinks to a pointer: read `AGENTS.md`; if used, Cursor acts
  as an implementer for one plan task and follows the hooks.
- Memory `owner-decision-log-and-autonomy`: fallback becomes the model ladder.

## Lead's calls (the owner may override)

- The main session runs brainstorming itself; no separate "grilling" Sonnet
  session. The owner can start a session on any model.
- Haiku is the implementer only when the plan gives the code; otherwise
  Sonnet, because cheap models on prose tasks take more turns.

## Left to the builder

Exact wording, as long as each file stays short.
