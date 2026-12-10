---
kind: decision
id: ADR-0021
title: "Orchestrator: Cursor preflight, worktree per task, verifier screenshots"
status: deprecated
created: 2026-12-10
updated: 2026-12-10
owner: human
related:
  - ADR-0020-agent-rules-split-and-roles-as-skills.md
  - ADR-0022-one-issue-contract-sonnet-writes-opus-runs.md
---

## Title

Orchestrator works from a worktree per task, checks the Cursor CLI first, and
gets screenshots for visual tasks.

## Context

An audit of the 2026-12-10 session (issues #99, #103, #104) found:

- `/home/agents/.local/bin/cursor-agent` pointed to another vendor's CLI after
  an IDE update. Nothing in the workflow checked it. Without `--model`, the
  Cursor CLI uses `auto`, which may pick any vendor's model.
- `check:commit` lints the whole working tree. Another agent's uncommitted file
  in the main checkout blocked an unrelated commit.
- `lint:tsdoc` runs only in `check:push`, so two TSDoc failures surfaced only
  at push, after Cursor reported done; one needed the `resolver`.
- A task worktree with 34 uncommitted files from an earlier session had no
  trace in its issue; `.agent/` was gone.
- A Cursor test encoded the new, wrong behaviour; the Cursor reviewer approved
  it and only `task-verifier` caught it.
- The owner reported a visual bug and got test counts, not a picture.

## Decision

- `/opus` starts with a Cursor preflight (`--version` format and
  `composer-2.5` in `--list-models`) and `git worktree list`. Every brief names
  `--model composer-2.5`.
- Each task runs in `/home/agents/wt/task-<n>-<slug>`. The orchestrator
  comments the branch and path on the issue at start, and commits, merges and
  pushes from the worktree. The main checkout only fast-forwards.
- `lead-agent.md` adds `pnpm run lint:tsdoc` to the lead's checks.
- `task-verifier` checks that tests assert the rule, and takes screenshots at
  375 and 768 px for visual tasks, with the Playwright MCP browser tools.

Rejected: `lint-staged` for `pre-commit`. It needs a new dependency and a gate
change, and the worktree rule removes the same failure.

## Consequences

- One more worktree and `pnpm install --offline` per task (seconds).
- Visual tasks cost one build and a browser run in the verifier.
- In a worktree, files under `.claude/` belong to the `agents` user, so only
  the hook guards them there, not the OS.
