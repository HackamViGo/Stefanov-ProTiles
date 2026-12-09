---
kind: standard
id: settings-proposal
title: "Proposal: Claude Code settings and hooks"
status: draft
created: 2026-12-09
updated: 2026-12-09
owner: human
---

A proposal. Nothing here is applied. The owner applies it, or says which parts.
Every claim about Claude Code behaviour is marked: `[VERIFIED: url]` or
`[UNVERIFIED]`.

## What the hooks already enforce

`[VERIFIED: .cursor/hooks/lib/rules.mjs:85-107]` The shell guard already blocks
`--no-verify`, force push, push to `main`, `git reset --hard`, `git clean -f`,
`gh pr merge`, `gh auth`, `chmod -R`, `chown` and `GITHUB_TOKEN`. The Claude
guard also blocks the GitHub MCP tools for merging and deleting. So these rules
are removed from `CLAUDE.md` as text.

## Gap 1: a large file read whole

`CLAUDE.md` and `AGENTS.md` say "read a file over 300 lines by section", which a
model can ignore. A hook can enforce it.

Add to `.claude/settings.json`, in `hooks.PreToolUse`:

```json
{
  "matcher": "Read",
  "hooks": [
    {
      "type": "command",
      "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/read-limit.mjs\""
    }
  ]
}
```

New file `.claude/hooks/read-limit.mjs` (the folder is read-only for the
`agents` profile, so the owner creates it):

```js
import { readFileSync } from "node:fs";
import { readStdin } from "../../.cursor/hooks/lib/rules.mjs";

const MAX_LINES = 300;
const input = await readStdin();
const ti = input.tool_input || {};
const path = ti.file_path || "";
if (path && ti.limit === undefined && ti.offset === undefined) {
  let lines = 0;
  try {
    lines = readFileSync(path, "utf8").split("\n").length;
  } catch {
    process.exit(0); // unreadable or missing: let the tool report it
  }
  if (lines > MAX_LINES) {
    console.error(
      `${path} has ${lines} lines. Read it by section: list headings with ` +
        `grep -n '^#' and Read with offset and limit, or ask repo-scout.`,
    );
    process.exit(2);
  }
}
```

`[VERIFIED: .claude/hooks/guard.mjs:46-49]` A hook that exits with code 2 and
writes to stderr blocks the call in this repo's current guard.
`[UNVERIFIED]` that the `Read` tool input has the fields `file_path`, `offset`
and `limit` in this Claude Code version. Test by reading a long file.

Trade-off: the hook also blocks the owner's own reads in a session. It is a
guard for context cost, so the limit is a constant at the top of the file.

## Gap 2: `.env` holds a key

A free Gemini key is planned in `.env`. No hook or rule blocks reading it.

Add to `.claude/settings.json`:

```json
{
  "permissions": {
    "deny": ["Read(./.env)", "Read(./.env.*)"]
  }
}
```

`[UNVERIFIED]` the exact deny-rule syntax; check it in the Claude Code
permissions docs before applying.

## Not proposed

- A deny rule for `pnpm add`. The owner allows adding a needed package at an
  exact version, so this stays a rule in `CLAUDE.md`.
- A `permissions.allow` list. The current setup relies on the OS profile and the
  guard; a second layer would only add noise.

## Skills and agents

- `/opus` and `/sonnet` set `disable-model-invocation: true`, so only the owner
  starts them. `[VERIFIED: https://code.claude.com/docs/en/skills]`
- Both set `model`. `[UNVERIFIED]` whether `model` in a skill switches the
  session model or only applies to one turn. If it does not switch, the owner
  starts the session on the right model.
- The subagents set `model` and `tools`.
  `[VERIFIED: https://code.claude.com/docs/en/claude-directory]` for the field
  names.
