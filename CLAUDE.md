---
kind: standard
id: claude
title: "Rules for Claude agents"
status: active
created: 2026-12-07
updated: 2026-12-11
owner: human
---

@AGENTS.md

The lead's workflow is in `.claude/lead.md`; a SessionStart hook prints it in
the main session. If it is not in your context and you are the main session,
read it.

## Models

Model tiers live in `~/.claude/CLAUDE.md` (all projects). This project adds
only: `researcher` = Haiku. Name the model on every dispatch.

## Subagents

Your own file is in `.claude/agents/` if you are one.

- `Explore` (global, Haiku, read-only; `~/.claude/agents/Explore.md`): reads,
  searches and summarizes, and answers in a few lines with `file:line`
  evidence: explores a folder, reads a file over 300 lines, summarizes gate
  output or a diff. It replaces the former `repo-scout`.
- `researcher` (Haiku): read-only. Library and API facts (Context7 first),
  web search, reading a public page. Checks answers against pinned versions.

Subagents read this file too, so keep it short.

## Skills

The Superpowers skills 7.0.2 are vendored in `.claude/skills/`, identical to
upstream except one line at the top of `brainstorming` that points to
`translator` (`ADR-0030`; re-add it after an update). Never edit them
otherwise. Where a skill names `superpowers:<name>`, use the project skill
`<name>`. References to an `.agents/` folder or to Matt Pocock skills are
deprecated. `translator` and `frontend` are the project's own skills. The
skill below is loaded at the start of every session:

@.claude/skills/using-superpowers/SKILL.md

## Git and GitHub

- Work lands on `dev`. `main` is production. The owner merges `dev` into
  `main` with a merge commit. Hooks block a push to `main`, a force push, a pull
  request merge and `--no-verify`.
- Use the GitHub MCP for issues, pull requests and reading CI. CI (`check`) is
  the real gate.
- Dependency versions are frozen. No upgrades, no TypeScript 7. The owner
  allows adding a needed package at an exact version.
- The commit and push hooks run `check:commit` and `check:push`. Do not run them
  by hand first; read the hook's result. Use `check:stop` for a quick turn check.

## Protected files

`.claude/settings.json` and `.claude/hooks/` are read-only for agents; only the
owner changes them. They are gate files (an ADR is needed). The rest of
`.claude/` (rules, agents, skills, `lead.md`) is writable without an ADR. You
may edit owner documents (`SPEC.md`, `AGENTS.md`, this file, ADRs). Change a
gate file (`docs/reference/gates.md`, section 5) only when the owner asks, with
an ADR.
