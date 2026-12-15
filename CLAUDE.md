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

## Workflow

Superpowers skills drive the work (`ADR-0026`): brainstorming, then a spec and
a plan in `docs/superpowers/`, then the plan's tasks. The main session is the
**lead**: it talks with the owner, writes the spec and the plan, dispatches
each task to an implementer subagent, decides on reviews and commits to `dev`.
The fallback order is in `AGENTS.md`, "When a task fails".

The owner usually brainstorms in his own Sonnet session, which writes the spec
in `docs/superpowers/specs/`; commit it to `dev`. A spec marked
`Approved by the owner` is the design: start at `writing-plans`, do not
question him again, but still say when it will not work. To understand him,
use the `translator` skill: it says which file of
`/home/agents/owner-profile/` (outside the repo, never in it) to read for
which case. Read only that file, not the whole profile.

## Models

Change a model here only. Name the model on every dispatch.

| Role                       | Model                                                     |
| -------------------------- | --------------------------------------------------------- |
| Lead                       | the main session (Opus by default)                        |
| Brainstorming with owner   | Sonnet, the owner's own session                           |
| Implementer                | Haiku when the plan gives the code, else Sonnet           |
| Task reviewer              | Sonnet                                                    |
| Final branch review        | Opus                                                      |
| Fix loop                   | one model up from the implementer; after Sonnet, the lead |
| `repo-scout`, `researcher` | Haiku                                                     |

## Subagents

Your own file is in `.claude/agents/` if you are one.

- `repo-scout` (Haiku): read-only. Reads, searches and summarizes, and answers
  in a few lines with `file:line` evidence: explores a folder, reads a file
  over 300 lines, summarizes gate output or a diff.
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

## Owner commands

- When you give the owner a command, write absolute paths. Use
  `/home/hackamvigo/` or `/home/agents/`, whichever applies. Never `~/`.
- Put a command in its own code block, one per step.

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
owner changes them. The rest of `.claude/` is writable. You may edit owner
documents (`SPEC.md`, `AGENTS.md`, this file, ADRs). Change a gate file
(`docs/reference/gates.md`, section 5) only when the owner asks, with an ADR.
