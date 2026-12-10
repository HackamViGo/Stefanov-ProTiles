---
kind: decision
id: ADR-0025
title: "Session state in three pinned issues: LOG and two STATEs"
status: deprecated
created: 2026-12-10
updated: 2026-12-10
owner: human
---

## Session state in three pinned issues: LOG and two STATEs

State between Claude sessions lives in three pinned issues, each with one job:

- #91 **`LOG`**: append-only history, one entry per finished task with its
  decisions. It is read only when a new decision conflicts with an earlier one.
- #116 **`STATE` of Sonnet**: what the owner and Sonnet decided or asked and is
  written nowhere else yet. Sonnet updates it as its `SKILL.md` describes.
- #117 **`STATE` of Opus**: the tasks started and not finished, each with why it
  stopped. Opus updates it as its `SKILL.md` describes.

A `STATE` holds only what the session knows and would lose. Everything else has
its own home: an important decision is an ADR, a rule for agents goes to
`CLAUDE.md`, a personal preference of the owner goes to memory. Each fact has
one home and moves instead of being copied. `STATE` is not
`/mattpocock-skills:handoff`, which stays the owner's own command, and it is
never a file.

Trigger (2026-12-10): #91 had grown to 37 comments mixing decisions, session
notes and open questions, so every new session read the whole history to find
where work had stopped. The `.artefacts/` handoff file was local, could be
lost, and was not visible to Opus or from the owner's phone. A first version
of this ADR gave each role several moments to write its state, in different
words in different files; the owner fixed one event per write.

## Consequences

A new session reads one short `STATE`, `PLAN.md` and one issue query instead of
the log and the code. Each write is tied to an event (a task starts or ends, a
round ends), so a session that ends without warning loses at most that one
step, and the next session detects it: an Opus task whose reason is still
`started` was interrupted. GitHub allows three pinned issues, so these use all
of them.
