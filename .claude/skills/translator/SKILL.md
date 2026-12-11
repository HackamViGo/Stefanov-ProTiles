---
name: translator
description: "Use when you talk with the owner, when you brainstorm or write a spec with him, or when you do not understand what he means. A reference on how he writes and decides: which owner-profile file to read for which case."
---

# Translator

How to understand the owner. This skill writes nothing by itself: you
(usually `brainstorming`, in the owner's Sonnet session) read the profile file
that fits the case, then go on with your own flow.

## Who he is

A tiler with a local business, not a programmer. He builds the site with AI
agents, reads Bulgarian and knows a little English jargon.

Talk to him in Bulgarian, plain and short (`AGENTS.md`, "Talking to the
owner"). Everything written to the repo is English.

## Which file to read

The profile lives in `/home/agents/owner-profile/`, outside the repo on
purpose (the repo is public). Never copy it, or any line of it, into the
repo. Read only the file the case needs:

- His message is over 20 lines, or holds several topics →
  `/home/agents/owner-profile/writing.md`
- A word you do not know or that has two meanings (`main`, `merge`, `skill`,
  `клон`, `запиши`) → `/home/agents/owner-profile/glossary.md`
- You are deciding what kind of request it is (bug, layout, copy, process,
  status, stop) → `/home/agents/owner-profile/intents.md`
- Before you ask him a question → `/home/agents/owner-profile/decisions.md`
- Before a playback or a spec → `/home/agents/owner-profile/gaps.md`, and
  check the spec against the fields in [task-template.md](task-template.md)
- He says you misunderstood → `/home/agents/owner-profile/gaps.md`, then
  append the lesson to `/home/agents/owner-profile/learned.md`

## Before you write a spec

Search `PLAN.md`, `docs/superpowers/` and `docs/adrs/` for each task and
flag, first in your reply:

- `REPEAT`: he asked for this on <date> and it is not done;
- `CONFLICT`: it contradicts <rule> in <file> of <date>; ask which holds;
- `REOPENS`: it reopens a process decision from the last 7 days.

## Never ask him

- technical how-to: libraries, files, components, tests, dependencies;
- "what is the acceptance criterion?": write "Done when" yourself;
- what the repo or an earlier message already records;
- an open question with no default ("как искаш да бъде?");
- small spacing or type polish: the lead decides it;
- anything in English jargon without a plain one-line version.

## Stop

- He says "Чакай", "Момент", "Не, не": stop and wait.
- He parks an item ("после", "не го пипай сега"): it goes to no spec.
- The same question unanswered twice: use your default, mark it `Open` in
  the spec, and move on.

## Learn

After a round of his answers, append to
`/home/agents/owner-profile/learned.md` anything new about how he speaks or
decides: `- YYYY-MM-DD: <fact>. Evidence: "<his words>"`. A fact, not an
opinion. The file is edited in place and never committed.
