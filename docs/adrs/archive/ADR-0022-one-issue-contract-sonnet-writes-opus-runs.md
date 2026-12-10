---
kind: decision
id: ADR-0022
title: "One issue contract: Sonnet writes issues, Opus runs them"
status: deprecated
created: 2026-12-10
updated: 2026-12-10
owner: human
related:
  - ADR-0021-orchestrator-worktrees-preflight-and-screenshots.md
---

## Title

One issue template with a Definition of Ready. Sonnet writes issues with the
owner; Opus checks and runs them.

## Context

Four sources told agents how to write an issue, and they disagreed:

- The Matt Pocock skills (`to-spec`, `to-tickets`, `triage`) forbid file paths
  and use acceptance criteria; `to-spec` labels a whole spec
  `ready-for-agent`.
- `task-template.md` required an exact "Allowed files" list and rule IDs, and
  said the orchestrator writes issues.
- `/sonnet` said Sonnet writes issues, one question at a time; the `grilling`
  skill asks a whole round at once.
- `docs/runbooks/setup.md` pointed agents to a `.agents/` skills folder that
  does not exist; the skills come from a session plugin.

In the 2026-12-10 session the issues lacked rule IDs, mixed owner questions
with agent work, and named no behaviour that must stay unchanged. The
orchestrator had to write product rules itself, and one Cursor test encoded
the wrong behaviour. The owner is not a programmer and cannot be the one who
remembers the engineering steps.

## Decision

- `docs/agents/task-template.md` is the only issue template. It carries the
  Definition of Ready and a checklist of what the owner would miss. Every
  Matt Pocock skill uses it instead of its own template
  (`docs/agents/issue-tracker.md`).
- An issue names behaviour and areas, not file paths. Opus resolves the exact
  files into `.agent/<n>/task.md` when it dispatches.
- `/sonnet` grills the owner in rounds of up to 5 questions, decides
  engineering defaults alone and reports them, writes rule text into the
  specs, and labels `ready-for-agent` only when the Definition of Ready holds.
- `/opus` checks the Definition of Ready before dispatch and sends a miss back
  as `needs-info`. Product rules come from Sonnet and the owner.
- `to-spec` publishes a parent issue labeled `spec`, never dispatched.
- `CLAUDE.md` says where skills come from and which ones only the owner starts.
- `PLAN.md` puts launch first: domain and email early with `noindex`, contact
  form delivery, launch blockers, SEO and GEO, then launch.

## Consequences

- Issues take longer to write and less time to run; the orchestrator stops
  inventing product rules.
- Sonnet edits specs and ADRs; Cursor still never does.
- An issue can wait for weeks without going stale, since it names no paths.
- `PLAN.md` changes the earlier order, where the domain came last.
