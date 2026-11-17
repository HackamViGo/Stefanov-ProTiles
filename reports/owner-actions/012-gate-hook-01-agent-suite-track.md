---
kind: runbook
id: 012-gate-hook-01-agent-suite-track
title: "Owner action: track agent hook suite or leave local (ESC-03)"
status: active
created: 2026-11-15
updated: 2026-11-15
owner: human
---

## Owner action: GATE-HOOK-01 / ESC-03

Do not edit `scripts/cursor-hooks/**` from an agent session. Paste one of the
README blocks below yourself if you want the tracked README to match the choice.

Source: gate-integrity report ESC-03 (GATE-AGENT-004/005), 2026-11-12. Backlog:
GATE-HOOK-01.

`pnpm run hooks:install` copies only ship guards plus the safeguard pair into
gitignored `.cursor/hooks/` (`install-cursor-hooks.mjs` `COPY_FILES`).
`scripts/cursor-hooks/hooks.agent.json` is tracked and names shell entrypoints
that are not in git. A fresh clone therefore has ship + safeguard only. Tier 0
(`postToolUse`) and tier 1 (`stop`) agent scripts are absent until someone
copies them by hand.

## Options

| Choice           | Maps to ESC-03                                                                             | Consequence                                                                                                                                                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Track the suite  | Stronger than (A) snapshot of `hooks.json` alone; overlaps (B) "track minimal agent rules" | Fresh clones get tier 0/1 agent hooks after `hooks:install`. The suite becomes a reviewed, protected surface. You must copy every local-only file into `scripts/cursor-hooks/`, extend `COPY_FILES` and wrappers, and keep `hooks.agent.json` in sync. |
| Leave local-only | (C)                                                                                        | Husky (`check:commit` / `check`) and CI tier 2 stay the binding gates. This machine keeps the suite; other machines do not. Document the list so nobody assumes `hooks:install` installed it.                                                          |

**Recommendation (axis):** **(C) local-only until ESC-01 (remote gate parity)
ships; then (A) optional defense-in-depth.** ESC-01 is the remote CI / Vercel
choice, not this file.

## Local-only `agent-*` files (this machine, 2026-11-15)

Under `.cursor/hooks/` and **not** under tracked `scripts/cursor-hooks/`:

- `agent-edited-files.mjs`
- `agent-lib.mjs`
- `agent-mcp-flag.mjs`
- `agent-mcp-flag.sh`
- `agent-package-scripts.mjs`
- `agent-readme-inject.mjs`
- `agent-readme-inject.sh`
- `agent-session.mjs`
- `agent-session-start.mjs`
- `agent-session-start.sh`
- `agent-shell-scripts-track.mjs`
- `agent-shell-scripts-track.sh`
- `agent-stop.mjs`
- `agent-stop.sh`
- `agent-subagent-stop.mjs`
- `agent-subagent-stop.sh`
- `agent-track-edits.mjs`
- `agent-track-edits.sh`
- `agent-user-secrets-guard.mjs`
- `agent-user-secrets-guard.sh`
- `agent-user-secrets-lib.mjs`

Tracked (install copies these; not local-only):
`scripts/cursor-hooks/agent-safeguard-guard.mjs`,
`scripts/cursor-hooks/agent-safeguard-paths.mjs`, plus the generated wrapper
`agent-safeguard-guard.sh`.

Backlog text also names `agent-validation-rules.mjs`. That file is not on this
machine.

## README patch — local-only (recommended until ESC-01)

Replace the "Quality gates" paragraph in `scripts/cursor-hooks/README.md` with:

```markdown
## Quality gates

Path→check tiers live in `scripts/gates/` (see
[gates/README.md](../../scripts/gates/README.md)). Agent stop / postToolUse call
`tsx scripts/gates/run.ts`.

`pnpm run hooks:install` copies only ship guards and `agent-safeguard-*` into
`.cursor/hooks/`. The rest of the agent suite is local-only under gitignored
`.cursor/hooks/` and is absent on a fresh clone. Inventory and the
track-versus-local choice:
`reports/owner-actions/012-gate-hook-01-agent-suite-track.md` (ESC-03 /
GATE-HOOK-01).
```

## README patch — after you track the suite

Use this only after the files above live under `scripts/cursor-hooks/` and
`install-cursor-hooks.mjs` copies them:

```markdown
## Quality gates

Path→check tiers live in `scripts/gates/` (see
[gates/README.md](../../scripts/gates/README.md)). Agent stop / postToolUse call
`tsx scripts/gates/run.ts`.

`pnpm run hooks:install` copies the ship guards, `agent-safeguard-*`, and the
tracked agent suite into `.cursor/hooks/`. Do not keep a second unpublished copy
only under `.cursor/hooks/`.
```

## Exact next steps if you later track the suite

1. Copy the local-only list into `scripts/cursor-hooks/` (owner edit; path is
   protected for agents).
2. Add those names to `COPY_FILES` and shell wrappers in
   `install-cursor-hooks.mjs`.
3. Run `pnpm run hooks:install` and confirm `.cursor/hooks.json` still matches
   `hooks.agent.json` plus `hooks.ship.json`.
4. Apply the second README patch.
5. Commit the new tracked scripts together with the installer. Do not commit
   `.cursor/`.
