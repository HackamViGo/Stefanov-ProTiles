---
kind: decision
id: ADR-0040
title: "Format on edit and a mobile check skill"
status: active
created: 2026-12-16
updated: 2026-12-16
owner: human
---

## Format on edit and a mobile check skill

The owner asked on 2026-12-16 for two additions under `.claude/`.

- `hooks/format-edited.mjs` (PostToolUse on `Write`, `Edit`, `MultiEdit`) runs
  Prettier on the edited file and Stylelint on CSS under `src/`.
- `skills/mobile-check/` opens every route at phone width and reports what is
  broken.

## Why

- `check:stop` checks neither format nor CSS, so such an error showed only at
  commit.
- Every page is built mobile first and the launch needs a check of each page.

## Consequences

- A file can change right after an edit. Read it again before a second edit if
  the edit fails to match.
- No gate is weaker: `check:commit` still runs the full checks.
- The hook does not see files written by shell commands.
