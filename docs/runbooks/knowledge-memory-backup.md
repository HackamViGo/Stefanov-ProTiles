---
kind: runbook
id: knowledge-memory-backup
title: "Backup knowledge-memory and local Cursor agent tree"
status: active
created: 2026-11-15
updated: 2026-11-15
owner: human
related:
  - ../standards/runbooks.md
  - ../decisions/ADR-0006-knowledge-memory-protocol.md
  - setup.md
  - troubleshooting.md
  - ../../AGENTS.md
---

## Backup knowledge-memory and local Cursor agent tree

## When

Every **two weeks**, or before a machine wipe / Cursor reset / risky MCP
upgrade. The store and agent rules live under gitignored `.cursor/` and are
missing on a fresh clone.

## Steps

1. From outside the repo (example destination `~/Backups/protiles-cursor/`),
   create a dated archive of the project `.cursor/` tree:

   ```bash
   REPO="/devtools/Projects/Stefanov-ProTiles"
   DEST="$HOME/Backups/protiles-cursor"
   mkdir -p "$DEST"
   STAMP="$(date +%Y-%m-%d)"
   zip -r "$DEST/cursor-${STAMP}.zip" "$REPO/.cursor" \
     -x "*.DS_Store" -x "*/node_modules/*"
   ```

2. Confirm the zip contains at least: `mcp.json`, `rules/` (including
   `memory.mdc`), `hooks/`, `memory/knowledge.db`.
3. Optional: also run the knowledge-memory admin `backup` against
   `KNOWLEDGE_MEMORY_DIR` if you want a DB-only copy (password-gated admin CLI
   under MemoryMCP).
4. Keep at least the last two archives; delete older ones when disk is tight.
5. `~/.config/knowledge-memory/` is optional and can be re-registered; prefer
   the project `.cursor/memory` zip as source of truth for ProTiles.

## Done when

A dated zip exists outside the repo and you can list `memory/knowledge.db` and
`rules/memory.mdc` inside it.
