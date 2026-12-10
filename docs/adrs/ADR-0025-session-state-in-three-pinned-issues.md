---
kind: decision
id: ADR-0025
title: "Session state in three pinned issues: decision log and two session states"
status: active
created: 2026-12-10
updated: 2026-12-10
owner: human
---

## Session state in three pinned issues: decision log and two session states

State between Claude sessions lives in three pinned issues, each with one job:

- #91 **Decision log**: append-only history. Opus adds one entry per closed
  issue. It is read only when a new decision conflicts with an earlier one.
- #116 **Session state: Sonnet**: what the owner and Sonnet started and have
  not settled, owner questions, unsaved local state, the next step. The body
  is rewritten after every round.
- #117 **Session state: Opus**: the task in progress with its last step, and
  the next 2-3 tasks. The body is rewritten when a task starts and after it closes.

Each fact has one home and moves instead of being copied: a session-state
line leaves in the step that turns it into an issue, a spec rule, an ADR or `PLAN.md`.
Sonnet's decisions go into `ready-for-agent` issues; Opus returns product
questions to Sonnet as `needs-info`. `ready-for-human` is only for what the
owner must do himself. `PLAN.md` becomes a big-picture checklist by page. More
than 5 items waiting in #116 means the next round asks only those. Each role
skill holds its own rules and a `reference/session-state.md` shape; that is
the only session state the roles keep, not `/mattpocock-skills:handoff`
and not a file.

Trigger (2026-12-10): #91 had grown to 37 comments mixing decisions, session
notes and open questions, so every new session read the whole history to find
where work had stopped. The `.artefacts/` handoff file was local, could be
lost, and was not visible to Opus or from the owner's phone.

## Consequences

A new session reads one short session state, `PLAN.md` and one issue query
instead of the log and the code. A session that runs out of tokens loses at
most one round or one task step. The roles must rewrite their session state at
every loop; a stale session state is the main risk, met by deleting a line in
the step that moves it.
GitHub allows three pinned issues, so these use all of them.
