---
kind: decision
id: ADR-0035
title: "Folder rules replace folder READMEs; no local gate-file block"
status: active
created: 2026-12-14
updated: 2026-12-14
owner: human
---

## Folder rules replace folder READMEs; no local gate-file block

The folder READMEs were written for an earlier tool. They were long, partly
wrong (files and paths that no longer exist) and agents did not know when to
read them. The guard also blocked the editing tools on gate files unless
`ALLOW_GATE_EDIT=1`, which got in the way of work the owner asked for.

The owner decided on 2026-12-14:

- All READMEs except the root one and the vendored skill files are deleted.
  What is still useful lives in `.claude/rules/`, one file per main folder.
  Claude Code loads a rule when it reads a matching file.
- The `ALLOW_GATE_EDIT` switch and the file-tool block on gate files are
  removed from the hooks.
- `.claude/settings.json` and `.claude/hooks/` belong to the owner's OS profile
  and are read-only for agents. The rest of `.claude/` is writable.

A skill with `paths` was rejected for the folder notes: the model decides
whether to load it, and its description sits in every session.

## Consequences

Nothing stops an agent from changing a gate file on this machine. `gate-adr`
still fails a pushed change that has no decision record. The git and GitHub
blocks in the guard are unchanged. The token catalogue is gone; search the CSS
for a token's users. A commit that changes a hook cannot be checked out in this
clone without the owner.
