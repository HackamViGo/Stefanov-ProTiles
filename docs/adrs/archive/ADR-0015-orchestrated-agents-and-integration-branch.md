---
kind: decision
id: ADR-0015
title: "Opus orchestrates, Cursor agents code, Calculator is the integration branch"
status: deprecated
created: 2026-12-07
updated: 2026-12-10
owner: human
---

## Opus orchestrates, Cursor agents code, Calculator is the integration branch

Five rewrites failed because the same agent wrote, checked and judged its own
work. Opus gives a task and a definition of done to a `lead` agent in
`cursor-agent`, which runs `implementer`, `test-author` and `reviewer`
subagents, merges their worktrees and reports. Opus checks the result and
takes over only after three failed returns. Tasks are GitHub Issues. Work
lands on `Calculator`, and only the owner merges `Calculator` into `main`,
which is production.

## Consequences

`main` stays the live site until the rebuild is complete. Opus never merges a
pull request on GitHub. The role files and hooks are owned by the owner's user,
so agents cannot change them.
