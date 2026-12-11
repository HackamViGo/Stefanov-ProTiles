# Agent system fixes — design

Status: draft, the owner reviews the list before the `ALLOW_GATE_EDIT=1`
session. Source: lead audit of 2026-12-11.

Most items touch `.claude/`, `.cursor/` or gate files, so they run in one
owner-attended session with `ALLOW_GATE_EDIT=1`.

## 1. Turn-end check runs again — done (ADR-0028)

- Now: `check:stop` ran from the Cursor `stop` hook
  (`.cursor/hooks/stop-check.mjs`, `docs/reference/gates.md:31`). Cursor left
  the workflow (ADR-0026); Claude has only a `PreToolUse` guard, so nothing
  runs `check:stop` at the end of a turn.
- Fix: a Claude `Stop` hook in `.claude/settings.json` that runs `check:stop`
  (port `stop-check.mjs`; on failure, block the stop and show the first 30
  lines). Update `gates.md`.

## 2. Translator writes specs in the main checkout

- Now: the translator creates a worktree and commits there. A new worktree has
  no `node_modules`, so the commit hook (`check:commit`) always fails and the
  spec stays uncommitted in a folder the lead does not know.
- Fix (owner's proposal): no worktree, no branch, no commit. The translator
  writes the spec into `/home/agents/audit-clone/docs/superpowers/specs/` and
  tells the owner the path; the lead commits it with an explicit path.
  Remove the worktree step from `.claude/skills/translator/SKILL.md` and the
  `translator/` branch merge from `CLAUDE.md`.

## 3. Learning output style — done

- Done 2026-12-11: the owner replaced `Learning` with his own output style
  (`~/.claude/output-styles/insight-proactive.md`). No repo change.

## 4. One design skill, not two

- Now: `translator` and `brainstorming` do the same job (question the owner,
  play back, write a spec). The lead uses `brainstorming`, the owner's session
  uses `translator`; two formats, two rule sets.
- Fix: `translator` is the project's brainstorming. `CLAUDE.md`: where a skill
  names `brainstorming`, use `translator`. Disable `brainstorming` in
  settings (`skillOverrides`; check that it works for a project skill).
  Add to `translator` what only `brainstorming` has: the builder check
  (a subagent reads the spec with the vendored
  `.claude/skills/brainstorming/builder-check-prompt.md`) and an "Approaches"
  line decided by the lead, not asked of the owner. Auto-invocation stays on
  (the owner's choice: if an agent starts it, the agent did not understand).

## 5. Default model Sonnet — no change

- Intentional (owner, 2026-12-11). No change.

## 6. Synced engineering skills still load

- Now: `~/.claude/settings.json` has `"engineering@synced": false`, yet this
  session still lists `engineering:debug`, `engineering:code-review`,
  `engineering:architecture`, … and `anthropic-skills:*`. They overlap
  `systematic-debugging`, `requesting-code-review` and the ADR format.
- Fix: find the switch that really hides them (plugin id or
  `skillOverrides` per skill) and verify in a new session.

## 7. `.cursor/` moves into `.claude/` — done (ADR-0028)

| Part | Decision |
|---|---|
| `hooks/lib/rules.mjs` (shared rules, used by `.claude/hooks/guard.mjs`, `scripts/checks/gate-adr.ts`, `scripts/check-tsdoc.ts`, tests) | Move to `.claude/hooks/lib/`, update every path |
| `hooks/stop-check.mjs` | Becomes the Claude `Stop` hook (item 1) |
| `hooks/guard-paths.mjs`, `hooks/guard-shell.mjs` | Delete: Cursor copies of `guard.mjs` |
| `hooks/session-start.mjs` | Delete: Claude loads `CLAUDE.md` itself |
| `hooks.json` | Delete |
| `hook-state/` (untracked) | Delete |
| `skills/frontend/` | Move to `.claude/skills/frontend/` with `paths: src/ui/**`; fix its rule "ask the owner ONE question" (technical questions never go to him); update paths in its scripts, `eslint.config.mjs`, `.dependency-cruiser.cjs`, `.gitignore`, `DESIGN-SYSTEM.md`, `docs/guides/agent-reference-ui-architecture.md`, `docs/standards/contributing.md` |
| `.cursorrules` (repo root) | Delete if nothing else reads it |

Then clean the docs that describe Cursor-only things: `docs/reference/gates.md`
(Cursor hooks, Cursor agents), `docs/runbooks/setup.md`,
`docs/runbooks/troubleshooting.md` (knowledge-memory MCP),
`docs/runbooks/knowledge-memory-backup.md`, `docs/standards/testing.md`,
`AGENTS.md`, `CLAUDE.md`. An ADR records the move.
