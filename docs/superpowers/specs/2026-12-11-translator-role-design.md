# Translator role — design

Short design (a small change: one project skill and its two reference files).

## Intent

The owner writes loose messages: many topics at once, no "done" criteria,
half-remembered names. The lead works best from a structured task. A
**translator** (a Sonnet session the owner talks to) questions him about the
product until the task is clear, and writes it down. The lead starts from that
file. The two contexts stay apart: the conversation lives in the translator's
session, the code in the lead's, and the file between them survives
compaction.

## Goals

- `/translator` in a Sonnet session loads the owner profile and the task
  template, questions the owner and writes one spec per task.
- The spec is a Superpowers design doc in `docs/superpowers/specs/`, so the
  lead goes straight to `writing-plans`, with no second round of questions.
- Every spec says what was already decided (PLAN.md, plans, ADRs) and flags a
  repeated or contradicted decision.

## Non-goals

- The translator writes no code, no plan, and edits no other file.
- No GitHub issues (PLAN.md: work is tracked in PLAN.md and plans).
- No change to the vendored Superpowers skills.

## Anti-goals

- A translator that adds questions the owner cannot answer (technical how-to,
  abstract "done" criteria). That would rebuild the old process.

## Approaches

- **A. A project skill `/translator` (picked).** Loaded only when called, so
  its rules stay out of the lead's context; the hand-off is the spec file.
- B. A role section in `CLAUDE.md`: loaded into every session, mixing the two
  contexts the owner wants apart.
- C. A subagent the lead calls: cannot hold a conversation with the owner.

## Files

- `.claude/skills/translator/SKILL.md`: the flow (below).
- `/home/agents/owner-profile/owner-profile.md` (moved out of the repo on
  2026-12-11: the repo is public and the profile is about a person; it was
  first at `docs/superpowers/owner-profile.md`): how the owner writes, his
  glossary (his word → what he means → how to check), recurring intents,
  decision style, failure patterns, blind spots. From the analysis of 130
  unique owner messages across 22 sessions (2026-12-07 to 2026-12-10). It lives outside `.claude/`
  because the hooks protect that folder and the translator must append to
  the profile without `ALLOW_GATE_EDIT`.
- `.claude/skills/translator/task-template.md`: the 14 fields, which ones he
  almost never gives, when to ask and when to derive; the process-request
  variant (what changes, owner file, what it replaces, what it conflicts
  with).
- `CLAUDE.md`: a "Translator" row in "Models" (Sonnet, the owner's own
  session); "Workflow": a spec marked approved by the owner starts at
  `writing-plans`; one line pointing every agent to `owner-profile.md`; the
  Skills paragraph names `translator` as the project's own skill next to the
  vendored ones.

## Flow of `/translator`

1. Read `PLAN.md`, the profile and the template. Search `docs/superpowers/`
   and `docs/adrs/` for the same topic.
2. Split the owner's message into tasks; one spec per task. Say the split back
   in one line per task.
3. Fill what the message and the repo answer. Ask the rest: at most 5
   numbered questions per round, Bulgarian, each with a default he can accept
   with one letter; ASCII sketch for layout. Never ask the "never ask" list.
4. Flag: a repeated decision ("REPEAT: asked on <date>"), a conflict with an
   earlier rule, a process decision reopened within days.
5. After each round of questions, append to the profile anything new it
   learned about how he speaks or decides that the profile does not record:
   one dated line under "Learned", stated as fact, with his words as
   evidence. No emotion, no politeness, no softening.
6. Play the task back in plain Bulgarian; he approves.
7. Write `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md` in English,
   with `Approved by the owner: <date>`, commit only that file and the
   profile on `dev`, and
   tell him to hand it to the lead.

## Lead's calls (the owner may override)

- The profile keeps his own Bulgarian words in the glossary and the question
  examples, with English next to them. They are data about how he speaks;
  translating them would lose the point. Everything else is English.
- A spec written by the translator is the design doc: the lead does not
  brainstorm it again, but still says "This does not work" when it will not.
- The translator commits to `dev` directly; it touches only its spec file
  and the profile.

## Left to the builder

Exact wording; the profile is condensed from the analysis to what changes a
decision.
