# Cursor hooks (tracked sources)

Two layers:

| Layer     | Toggle                                                  | Role                                                                                                       |
| --------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Ship**  | Always on (even when `stop hooks`)                      | Block `--no-verify`, force push, destructive git, risky deploy via `beforeShellExecution`                  |
| **Agent** | `start hooks` / `stop hooks` → `scripts/owner-hooks.sh` | Safeguard file edits, stop-hook fast validation, folder briefs, knowledge-memory reminders, `.USER/` guard |

## Install

```bash
pnpm run hooks:install
```

Runs on `pnpm install` via `prepare`. Copies `ship-git-guard` +
`agent-safeguard-guard` into `.cursor/hooks/` and writes merged
`.cursor/hooks.json`.

## Owner toggle (agent layer only)

From repo root (interactive owner TTY + owner key file under the local
secrets dir):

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

This wraps `git` in the ProTiles tree with the same rules as the Cursor ship
hook.

## Agent hooks (what runs when)

All state lives in one file, `.agent/.session.json`, keyed by `conversation_id`
(parallel chats stay separate). Nothing here locks files; only the secrets and
safeguard guards deny.

| Event                                                            | Script                                              | Behavior                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionStart`                                                   | `agent-session-start`                               | ~10 lines (if it stays silent, `agent-readme-inject` delivers the rules on the first tool call): bug protocol, task convention, active tasks, warning when two active tasks list the same path                                                                                                                                                                                    |
| `preToolUse`                                                     | `agent-user-secrets-guard`, `agent-safeguard-guard` | **Deny** `.USER/` access and edits to safeguard files (fail-closed)                                                                                                                                                                                                                                                                                                               |
| `beforeShellExecution` / `beforeReadFile` / `beforeMCPExecution` | `agent-user-secrets-guard`                          | **Deny** anything referencing `.USER/`                                                                                                                                                                                                                                                                                                                                            |
| `postToolUse` Shell (+ `postToolUseFailure`)                     | `agent-shell-scripts-track`                         | Records failed `package.json` scripts, clears them when the script passes. Cursor often reports non-zero Shell as `postToolUseFailure`; the hook parses `ELIFECYCLE` / `exit code N` from the error text (not left as `null`). Lint/format failures fill `failures` but do **not** set sticky `failed` (only `lint:types` / `test*` / `build*` / `check*` arm the save reminder). |
| `postToolUse` Write/Edit                                         | `agent-track-edits`                                 | Records the edited path, runs gate tier 0 on it. Tier 0 Prettier is `--check` only; on failure the agent is told to run `prettier --write` (or fix by hand).                                                                                                                                                                                                                      |
| `postToolUse` Read/Grep/Write/StrReplace                         | `agent-readme-inject`                               | First touch of a folder: injects the `<!-- brief -->` block of the nearest README (once per folder per chat)                                                                                                                                                                                                                                                                      |
| `postToolUse` MCP                                                | `agent-mcp-flag`                                    | Memory MCP: `search_knowledge` / `save_learning` / `update_learning` set flags (searched, hit or empty, saved); failed saves do not count. Protocol: `.cursor/rules/memory.mdc`.                                                                                                                                                                                                  |
| `subagentStop`                                                   | `agent-subagent-stop`                               | Adds the subagent's `modified_files` to the parent chat                                                                                                                                                                                                                                                                                                                           |
| `stop`                                                           | `agent-stop`                                        | Gate tier 1 on edited files that still exist (deleted ones are pruned), then pending failed scripts, then at most one reminder per topic per chat (below)                                                                                                                                                                                                                         |

**Trap:** `pkill -f` matching `pnpm run` / `next` sticky-fails script `dev` →
kill by PID; clear session `failures.dev` then stub-`next` `pnpm run 'dev'` exit
0 without ELIFECYCLE (`|| true` is not enough)
(kb:e5e97119-aa2c-4065-b5e9-96a62ec78b7f).

**Incident:** sticky manual test-inventory approve / owner-key
merry-go-round → owner removed that approve path and hash manifest; gate is
now `check:test-assertion-floor` (it/expect must not drop vs HEAD)
(kb:100abbc5-d33b-485f-974c-3d6cd0432a43).

**Stop reminders** (each sent once per chat, silent otherwise):

- **save:** a type, test or build failure (`lint:types`, `test*`, `build*`,
  `check`, or tier-1 `tsc`/`vitest`) happened in this chat; lint/format failures
  do not count, no memory was saved (`save_learning` / `update_learning`), and
  `search_knowledge` was not called or found nothing. Names the README(s) of the
  edited folders for the Incident/Trap line (`kb:<id>`).
- **archive:** an active task is `completed`/`failed`/`closed`, and this chat
  edited one of its `files`.

Subagents: their hooks fire under their own conversation id and they do have
MCP. `subagentStop` copies their edits (`modified_files`, else their own
session's `edited`/`touched`) into the parent's state; the raw payload keys land
in `.agent/.subagent-last.json` for debugging.

## Manifests

- `hooks.ship.json` — always merged
- `hooks.agent.json` — **baseline** agent layer (merged when not owner-disabled):
  `sessionStart` + README inject (`agent-readme-inject`) only
- `hooks.agent.full.json` — full agent suite preserved for later (stop-hook,
  secrets, safeguard, shell track, mcp-flag, subagentStop, …). Not merged by
  install until the owner swaps it in or replaces the baseline manifest.
  **D3 pending (do not merge yet):** stop session path `conversations[id]`
  fix, secrets `.USER` FP, reminders/README alignment, install→full manifest

## Quality gates

Path→check tiers live in `scripts/gates/` (see
[gates/README.md](../../gates/README.md)). Agent stop / postToolUse call
`tsx scripts/gates/run.ts`. Install still copies only ship + safeguard into
`.cursor/hooks/`; other agent hook scripts remain local under `.cursor/hooks/`
until a future track-all install.
