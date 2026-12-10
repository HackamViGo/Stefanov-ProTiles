---
kind: decision
id: ADR-0020
title: "Agent rules split by audience, roles as skills, .agent/ handoff"
status: active
created: 2026-12-09
updated: 2026-12-10
owner: human
related:
  - ../../AGENTS.md
  - ADR-0021-orchestrator-worktrees-preflight-and-screenshots.md
---

## Title

Agent rules split by audience, roles as skills, `.agent/` handoff.

## Context

`CLAUDE.md` mixed rules for every Claude agent with the orchestrator's role and
imported `.cursorrules`, which holds the rules for every agent. Subagents read
`CLAUDE.md` too, so every line costs tokens on each run. The escalation rule
("three returns to the lead, then Opus fixes it") contradicted "Opus does not
write code". Cursor agents have no GitHub access, so issues cannot carry tasks
to them.

## Decision

- Rules for **every** agent are in `AGENTS.md`. Rules only for Claude agents are
  in `CLAUDE.md`. Rules only for Cursor are in `.cursorrules`.
- The Opus and Sonnet roles are skills, `/opus` and `/sonnet`, started by the
  owner as the first prompt of a chat. They are not in `CLAUDE.md`.
- One escalation ladder (`AGENTS.md`): up to 3 cycles per Cursor parent run, one
  return from Opus, one attempt by the `resolver` subagent, then the owner.
- The reviewer in Cursor may fix a tiny finding itself under a mechanical rule
  (one file, about 10 lines, no test edit, no new file).
- Tasks move between Opus and Cursor as files in the gitignored `.agent/<issue>/`.
- `.claude/` is exempt from the frontmatter check, like `.cursor/`, because
  skills and subagents need Claude Code's own frontmatter.

## Consequences

- `CLAUDE.md` is short and the same for Opus, Sonnet and the subagents.
- A role change is an edit to one skill, not to the shared files.
- `.agent/` state is local and can be lost; the issue summary is the record.
- The reviewer can now change code. The next automatic check is the review of
  that change, and every fix counts as a cycle.
- Left out: a script for the Gemini text check and a `test:rule` script. Both
  need their own issue and ADR.
