# Cursor hooks (tracked sources)

Two layers:

| Layer     | Toggle                                                  | Role                                                                                      |
| --------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **Ship**  | Always on (even when `stop hooks`)                      | Block `--no-verify`, force push, destructive git, risky deploy via `beforeShellExecution` |
| **Agent** | `start hooks` / `stop hooks` → `scripts/owner-hooks.sh` | Safeguard file edits, stop-hook fast validation, task locks, `.USER/` guard               |

## Install

```bash
pnpm run hooks:install
```

Runs on `pnpm install` via `prepare`. Copies `ship-git-guard` + `agent-safeguard-guard` into `.cursor/hooks/` and writes merged `.cursor/hooks.json`.

## Owner toggle (agent layer only)

From repo root (interactive owner TTY + `.USER/test-registry-approve-key.txt`):

```bash
/path/to/.USER/owner-hooks.sh stop hooks   # agent off, ship on
/path/to/.USER/owner-hooks.sh start hooks  # agent on
/path/to/.USER/owner-hooks.sh install hooks
```

Shell aliases: `stop hooks` / `start hooks` in `~/.bash_aliases`.

## Terminal git wrapper (owner shell)

Add to `~/.bash_aliases` after `_protiles_in_repo`:

```bash
source "/devtools/Projects/Stefanov-ProTiles/scripts/cursor-hooks/protiles-terminal-git-guard.sh"
```

This wraps `git` in the ProTiles tree with the same rules as the Cursor ship hook.

## Manifests

- `hooks.ship.json` — always merged
- `hooks.agent.json` — merged only when agent hooks are not owner-disabled

## Quality gates

Path→check tiers live in `scripts/gates/` (see [gates/README.md](../gates/README.md)). Agent stop / postToolUse call `tsx scripts/gates/run.ts`. Install still copies only ship + safeguard into `.cursor/hooks/`; other agent hook scripts remain local under `.cursor/hooks/` until a future track-all install.
