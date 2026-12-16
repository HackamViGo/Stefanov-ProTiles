---
kind: decision
id: ADR-0037
title: "Prettier skips the agent folders"
status: active
created: 2026-12-14
updated: 2026-12-14
owner: human
---

## Prettier skips the agent folders

A local, untracked audit note in `.claude-audit/` failed `format:check` and
blocked an unrelated commit. `prettier --check .` reads `.gitignore` but not
`.git/info/exclude`.

The owner decided on 2026-12-14 ("махни форматирането на .claude/ и всичко в
нея"): Prettier no longer checks `.claude/` or `.claude-audit/`. Product code
and the other documents are formatted as before.
