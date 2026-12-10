---
kind: decision
id: ADR-0026
title: "Superpowers skills replace the orchestrated issue workflow"
status: active
created: 2026-12-10
updated: 2026-12-10
owner: human
related:
  - ../../AGENTS.md
---

## Superpowers skills replace the orchestrated issue workflow

The project drops its own agent process and follows the Superpowers skills:
brainstorming with the owner, a written spec, an implementation plan, then
the plan's tasks done one by one with review and verification. Specs and plans
live in `docs/superpowers/`, which the frontmatter, markdownlint and Prettier
gates skip because the skills write them in their own format.

The skills are vendored, not installed as a plugin: Superpowers 7.0.2 is
copied unchanged into `.claude/skills/` with its MIT license, and `CLAUDE.md`
loads `using-superpowers` at session start in place of the plugin's hook. A
plugin updates itself; a vendored copy changes only when the owner decides,
like a pinned dependency. ESLint and Prettier skip the copy, and Prettier
skips the skills' git-ignored workspace `.superpowers/`.

The main session leads; each plan task goes to an implementer subagent, with
the model for each role set once in `CLAUDE.md`, "Models" (design:
`docs/superpowers/specs/2026-12-10-agent-roles-design.md`). Cursor is not part
of the workflow. When a task fails, a stronger implementer fixes it; when that
fails, the lead fixes it and the work goes on. Nothing technical goes to the
owner. The owner decides what the site does,
how it looks and its text, tests the preview and merges into `main`.

Removed with this decision: the Opus and Sonnet role skills, the `resolver`
and `task-verifier` subagents, the Cursor parent, reviewer and test-author
agents, the issue contract in `docs/agents/`, the `.agent/` handoff files, the
pinned session-state issues and the triage labels. ADR-0015, ADR-0020,
ADR-0021, ADR-0022 and ADR-0025 move to `docs/adrs/archive/`.

Trigger (2026-12-10): the process had grown larger than the three-page site.
It mixed two skill sets (Superpowers, then Matt Pocock), sent technical
choices to the owner, kept the strongest model away from the code, and merged
before running the end-to-end tests. Matt Pocock's work-creating skills can
only be started by the owner, which made the owner the router of a process he
does not need to understand.

## Consequences

One skill set and one place for work in progress: the plan file, which every
agent, Cursor included, can read. The gates, hooks and CI stay as they are;
only the process around them changes. Open issues are moved into plans when
their work starts.
