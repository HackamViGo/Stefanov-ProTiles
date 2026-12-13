---
kind: decision
id: ADR-0028
title: "Cursor is removed; agent tooling lives in .claude"
status: active
created: 2026-12-11
updated: 2026-12-11
owner: human
---

## Cursor is removed; agent tooling lives in .claude

Cursor left the workflow with ADR-0026, but its files stayed and some still
did real work. The shared rule list (`rules.mjs`) and the `frontend` skill
lived in `.cursor/`, and the turn-end check (`check:stop`) ran only from the
Cursor `stop` hook. With Cursor gone, no agent ran that check, and Claude
never loaded the `frontend` skill by itself.

Everything still in use moves into `.claude/`: the rules to
`.claude/hooks/lib/rules.mjs`, the skill to `.claude/skills/frontend/` (it
loads by `paths:` when an agent works in `src/ui/` or `src/app/`), and the
turn-end check to a Claude `Stop` hook (`.claude/hooks/stop-check.mjs`). The
hook runs only when the working tree has changes, and it does not block a
second time in a row, so it cannot loop.

Removed: the Cursor hooks and `hooks.json`, `.cursorrules`, `.cursorignore`,
the Cursor sandbox override in `playwright.config.ts`, and the
knowledge-memory runbook. ADR-0006 (knowledge-memory, a Cursor MCP) moves to
`docs/adrs/archive/`. `.cursor/` is git-ignored as a whole.

A guard hook that cannot read its input now blocks the call (exit 2) instead
of allowing it (ADR-0024).

## Consequences

One folder for agent tooling, and the quick check runs again at the end of a
lead turn with changes. Lint scope stays the same: the `frontend` skill is
still linted, formatted and duplication-checked; the vendored Superpowers
skills stay out of ESLint and Prettier.
