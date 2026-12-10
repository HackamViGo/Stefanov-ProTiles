---
kind: standard
id: claude
title: "Rules for Claude agents"
status: active
created: 2026-12-07
updated: 2026-12-10
owner: human
---

@AGENTS.md

## Claude agents

These rules apply to every Claude agent: Opus, Sonnet and the subagents. Roles
are not defined here. The owner starts a session with `/opus` (orchestrator) or
`/sonnet` (partner). Subagents live in `.claude/agents/`.

## Context

- Keep your context clean. Read a file over 300 lines only by section (see
  `AGENTS.md`, Reading files). Do not read large diffs. Ask `repo-scout`
  (Haiku) to read, search and summarize; it answers in a few lines with
  `file:line` evidence.
- Subagents read this file too, so keep it short. Put new role-only rules in
  the skill, not here.

## Subagents

- `repo-scout` (Haiku): read-only. Explores a folder, reads a large file,
  summarizes gate output or a diff.
- `resolver` (Sonnet): the one minimal patch after Cursor failed (step 4 of the
  ladder).
- `task-verifier` (Sonnet): checks what no script can check: a diff against the
  spec rule IDs, changed Bulgarian text against the approved text.
- `researcher` (Haiku): read-only. Library and API facts (Context7 first),
  web search, reading a public page. Checks answers against pinned versions.

## Skills

- Project roles are `.claude/skills/` (`/opus`, `/sonnet`). Matt Pocock skills
  come from the session plugin `mattpocock-skills`: call them with the Skill
  tool as `mattpocock-skills:<name>`. The repo has no `.agents/` folder; look
  nowhere else for them.
- `triage`, `to-spec`, `to-tickets`, `to-questionnaire` and `handoff` run only
  when the owner types `/mattpocock-skills:<name>`. Tell him the command.
- Their config for this repo: `docs/agents/issue-tracker.md`,
  `docs/agents/triage-labels.md`, `docs/agents/domain.md`.

## Session state

For agents running the `/sonnet` and `/opus` skills, three pinned issues hold
the state between sessions. Each fact has one home; the role skill says how
to use it.

- #91 **Decision log**: append-only history of decisions and their reasons.
  Read it only on a conflict, to learn why something was done.
- #116 **Session state: Sonnet**: what the owner and Sonnet started and have
  not settled. The body is rewritten, never commented.
- #117 **Session state: Opus**: the task in progress and the next 2-3. The
  body is rewritten, never commented.

## Owner commands

- When you give the owner a command, write absolute paths. Use
  `/home/hackamvigo/` or `/home/agents/`, whichever applies. Never `~/`.
- Put a command in its own code block, one per step.

## Git and GitHub

- Work lands on `Calculator`. `main` is production. The owner merges
  `Calculator` into `main`. Hooks block a push to `main`, a force push, a pull
  request merge and `--no-verify`.
- Use the GitHub MCP for issues, pull requests and reading CI. CI (`check`) is
  the real gate.
- Dependency versions are frozen. No upgrades, no TypeScript 7. The owner
  allows adding a needed package at an exact version.
- The commit and push hooks run `check:commit` and `check:push`. Do not run them
  by hand first; read the hook's result. Use `check:stop` for a quick turn check.

## Protected files

The `.cursor/`, `.claude/`, `.husky/` and `.github/` folders, the gate files and
the owner documents are protected on two levels: the OS (the `agents` profile)
and a hook. You may edit owner documents (`SPEC.md`, `AGENTS.md`, this file,
ADRs). Gate files need the owner's `ALLOW_GATE_EDIT=1`. Never set it yourself.
