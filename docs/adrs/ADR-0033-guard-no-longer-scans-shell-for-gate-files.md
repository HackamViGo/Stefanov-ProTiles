---
kind: decision
id: ADR-0033
title: "The guard no longer scans shell commands for gate files"
status: active
created: 2026-12-13
updated: 2026-12-13
owner: human
---

## The guard no longer scans shell commands for gate files

`guard.mjs` blocked a shell command that held both a write verb and the name of
a gate file. A redirect counts as a write verb, so read-only commands were
blocked too, several times on 2026-12-13. The check is a text match and cannot
tell reading from writing.

The owner turned it off on 2026-12-13: `guard.mjs` passes `gateFiles: false`
to `checkShellWrite`, whatever `ALLOW_GATE_EDIT` says.

The guard still blocks:

- forbidden shell commands (`--no-verify`, force push, push to `main`,
  `reset --hard`, remote branch deletion, PR merge and the rest of
  `FORBIDDEN_SHELL`);
- the editing tools on gate files without `ALLOW_GATE_EDIT=1`;
- merges, deletions and writes to `main` through the GitHub MCP.

## Consequences

A shell command can now change a gate file on this machine without being
stopped. The rule is unchanged: agents do not edit gate files without the
owner. `gate-adr` still fails a pushed change to a gate file that has no
decision record, and the OS still blocks the folders it protects.
`checkShellWrite` stays in `rules.mjs`; the guard calls it with both checks
off.
