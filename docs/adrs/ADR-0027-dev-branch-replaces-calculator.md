---
kind: decision
id: ADR-0027
title: "The dev branch replaces Calculator as the working branch"
status: active
created: 2026-12-10
updated: 2026-12-10
owner: human
---

## The dev branch replaces Calculator as the working branch

`Calculator` was merged into `main` (pull request 118, a merge commit). Work
now lands on `dev`, created from `main` after that merge. `main` stays
production, and the owner merges `dev` into it with a merge commit, so each
commit stays findable in the history.

The name `Calculator` tied the branch to one page, while the work now covers
the price list and contacts pages too. The repo guard in
`.cursor/hooks/lib/rules.mjs` that blocks deleting the working branch now
names `dev` instead of `Calculator`.
