---
kind: decision
id: ADR-0030
title: "Translator is a reference skill that brainstorming reads"
status: active
created: 2026-12-11
updated: 2026-12-11
owner: human
---

## Translator is a reference skill that brainstorming reads

`translator` and `brainstorming` did the same job (question the owner, play
back, write a spec) with two rule sets, and the translator wrote specs in a
worktree whose commit hook could not run. The owner brainstorms in his own
Sonnet session; the lead takes the spec, writes the plan and dispatches the
work.

`brainstorming` now writes the spec. `translator` becomes a reference: who
the owner is in three lines, and a decision tree that names one owner-profile
file per case (a long message, an unknown word, the type of request, before a
question, before a playback or spec, after a misunderstanding). The tree is
plain Markdown, not YAML: the owner reads it too, and YAML breaks on a bad
indent.

The owner profile is split into focused files in `/home/agents/owner-profile/`
(`writing`, `glossary`, `intents`, `decisions`, `gaps`, `learned`, plus a
README), so an agent reads only the part it needs. It stays outside the repo:
the repo is public and the profile must never reach GitHub.

One line is added at the top of the vendored `brainstorming/SKILL.md`,
pointing to `translator`. This breaks "identical to upstream" on purpose; the
line is re-added after every Superpowers update.

## Consequences

One flow with the owner instead of two, and a lean main session: the lead
reads one profile file, not the whole profile. The `translator/` branch and
its worktree are gone. Items 2 and 4 of
`docs/superpowers/specs/2026-12-11-system-fixes-design.md` are replaced by
this decision.
