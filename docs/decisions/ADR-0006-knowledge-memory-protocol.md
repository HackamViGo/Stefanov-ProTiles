---
kind: decision
id: ADR-0006
title: "Knowledge-memory protocol for agent learnings and folder README traps"
status: active
created: 2026-11-15
updated: 2026-11-16
owner: human
related:
  - ../standards/decisions.md
  - ../runbooks/knowledge-memory-backup.md
  - ../runbooks/setup.md
  - ../../AGENTS.md
  - ADR-0003-src-layer-architecture.md
---

## Knowledge-memory protocol for agent learnings and folder README traps

## Context

Agents repeatedly rediscover the same failures (gates, hooks, UI). A
project-scoped knowledge-memory MCP store already exists under
`.cursor/memory/`, but naming, confidence, README Incident/Trap lines, and when
to `save_learning` vs `update_learning` were only partial and inconsistent.

## Decision

1. **Canonical agent protocol** lives in local `.cursor/rules/memory.mdc`
   (`alwaysApply: true`). Tracked entry points: this ADR,
   [`AGENTS.md`](../../AGENTS.md), and
   [`docs/runbooks/knowledge-memory-backup.md`](../runbooks/knowledge-memory-backup.md).
2. Product language is **memory**; MCP tool names stay `save_learning` /
   `update_learning` / `search_knowledge` / `get_knowledge` / `pin_learning`.
3. Exactly **two** pinned memories carry tag `TEMPLATE` only: Memory field
   template and README field template.
4. Domain (`UI` \| `Logic` \| `Data`) and tags are required **only when
   determinable**. Page tags: every affected page slug. `docs`: only
   documentation, and only when the file is `.md`. `config`: only configs,
   linters, and what is related to them — nothing else.
5. Confidence: new save and every update start at `experimental`; successful
   reuse without content change bumps one step toward `confirmed`.
6. Folder README briefs use Purpose / Key files / Incident|Trap / Tests.
   Existing Trap lines without `kb:` stay until that problem is fixed again;
   then recording a memory and `(kb:<id>)` is mandatory.
7. README depth rules (L1/L2, L3 under `src/ui/`, exclusions) are documented in
   `memory.mdc` only for this adoption — missing README files are not
   mass-created by this decision.

## Consequences

- Agents have one always-applied rule for search → fix → save/update → README.
- `.cursor/` remains gitignored; clones need local rules/MCP setup (see setup
  runbook).
- Backup of `.cursor/` is an owner operational task (every two weeks).
