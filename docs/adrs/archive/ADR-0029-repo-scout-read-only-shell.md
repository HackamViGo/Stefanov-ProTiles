---
kind: decision
id: ADR-0029
title: "repo-scout may run read-only shell commands"
status: deprecated
created: 2026-12-11
updated: 2026-12-14
owner: human
---

## repo-scout may run read-only shell commands

`repo-scout` exists to explore folders and find which file holds an answer,
but its hook allowed only `git diff`, `show`, `log` and `status`, and this app
gives subagents no `Glob` or `Grep` tool. On 2026-12-11 three scouts could not
list a single folder and returned `[UNKNOWN]` for most of their brief.

The hook (`.claude/hooks/scout-read-only.mjs`) now allows one read-only
command at a time: `ls`, `tree`, `find`, `rg`, `grep`, `head`, `tail`, `wc`,
`du`, `stat`, `file`, `jq`, and `git diff|show|log|status|ls-files|blame|grep`.
It still blocks pipes, redirects, chaining and `$(`/`${` expansion, and the
options that write a file, run another program or never end (`find -exec`,
`find -delete`, `rg --pre`, `tree -o`, `tail -f`, `file -C`, `git --output`,
`git --ext-diff`, `git grep -O`). The scout still has no write tool, so it can
see what it needs and change nothing. It never opens secrets.

The user-level `~/.claude/agents/repo-scout.md`, an older copy without the
hook, is deleted so only the project agent exists.

## Consequences

Scouts answer folder and search questions themselves. A new read-only command
is added to the hook's list with this ADR updated; a command that can write
never is.

Superseded by ADR-0036 on 2026-12-14: the global `Explore` agent replaces
`repo-scout`.
