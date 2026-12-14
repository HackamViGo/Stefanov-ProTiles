---
kind: decision
id: ADR-0036
title: "Global Explore agent, lead text by SessionStart hook, narrower gate"
status: active
created: 2026-12-14
updated: 2026-12-14
owner: human
---

## Global Explore agent, lead text by SessionStart hook, narrower gate

An audit on 2026-12-14 found four things that cost tokens or misled agents.

- A global `Explore` agent shadowed the built-in one, ran on Sonnet and
  overlapped `repo-scout`.
- Every subagent loads `CLAUDE.md` and `AGENTS.md`, including the sections only
  the lead needs (workflow, how to talk to the owner, the failure ladder).
- `CLAUDE.md` said the rest of `.claude/` is writable, but `.claude/**` was a
  gate file, so a rule or agent edit failed `gate-adr` at push.
- The guard hook matcher started node on every tool call, while `guard.mjs`
  checks only Bash and `mcp__github__*`.

The owner decided on 2026-12-14:

- **Explore replaces repo-scout.** `~/.claude/agents/Explore.md` runs on Haiku
  with `omitClaudeMd` and its own read-only Bash hook. `.claude/agents/repo-scout.md`
  is deleted. This supersedes ADR-0029, which moves to the archive.
- **Lead text by hook.** The lead-only text moves to `.claude/lead.md`. A
  SessionStart hook (`startup|resume|clear|compact`) prints it into the main
  session with the branch, `git status` and the active plan's next task.
  Subagents load `CLAUDE.md` and `AGENTS.md` but not SessionStart output, so
  they stop carrying it. The output stays below the 10,000-character hook
  limit.
- **Narrower gate.** The gate files `.claude/**` become `.claude/settings.json`
  and `.claude/hooks/**`. `CLAUDE.md` and `AGENTS.md` were never gated; rules,
  agents and skills are instruction text like them.
- **Narrower guard matcher.** The PreToolUse matcher becomes
  `Bash|mcp__github__.*`.

## Consequences

The owner applies the settings and hooks part by hand, because agents cannot
write those files (ADR-0035). Explore's hook path is absolute and specific to
this machine. That subagents get no SessionStart output is inferred from the
docs and is checked in a new session after the change.
