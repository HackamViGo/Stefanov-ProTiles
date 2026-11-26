---
kind: standard
id: troubleshooting
title: "Troubleshooting"
status: active
created: 2026-11-07
updated: 2026-11-18
owner: human
related:
  - setup.md
  - knowledge-memory-backup.md
  - ../standards/contributing.md
  - ../guides/images-and-media.md
---

## Troubleshooting

## TypeScript: Next.js route types missing

**Symptoms:** Errors about `.next/types` or missing generated types after a
fresh clone.

**Fix:** Generate them once:

```bash
pnpm dev
```

or

```bash
pnpm run build
```

`tsconfig.json` includes `.next/types/**/*.ts` and `.next/dev/types/**/*.ts`
when present. Only the `build` step (`pnpm run build`, tier 2 of the gate
runner) clears `.next`; `check:light` does not. Run `pnpm dev` or
`pnpm run build` once so route types exist before running `pnpm run lint:types`
alone. See [typescript standard](../standards/typescript.md).

## ESLint fails on a clean clone

**Symptoms:** `eslint` errors immediately after `git clone` before
`pnpm install`.

**Fix:**

```bash
pnpm install
```

ESLint uses `typescript-eslint` project service and plugins from `node_modules`.
The workspace must be installed; enable flat config in the VS Code ESLint
extension (`eslint.useFlatConfig`: true). **`.vscode/` is gitignored** — add
that setting in your user or local workspace settings (see [setup.md](setup.md)
editor section).

If the editor still lints the wrong cwd, set
`"eslint.workingDirectories": [{ "mode": "auto" }]`.

## pnpm peer warning: `eslint-plugin-jsx-a11y` and ESLint 10

**Symptoms:** Install prints a peer dependency warning:
`eslint-plugin-jsx-a11y@6.10.2` expects ESLint ^9 while the repo uses ESLint 10.

**Expected:** This repo allows that mismatch in
[`pnpm-workspace.yaml`](../../pnpm-workspace.yaml)
(`peerDependencyRules.allowedVersions`). The plugin is wired in
[`eslint.config.mjs`](../../eslint.config.mjs). Revisit when jsx-a11y ships
official ESLint 10 support (see comment in `pnpm-workspace.yaml`).

## The Hook form returns 503

**Cause:** `INQUIRY_WEBHOOK_URL` is unset or empty.

**Fix:** Set it in `.env.local` for dev or in the host’s env for production
([setup.md](setup.md)).

## Loader throws on JSON edit

**Cause:** A content parser rejected a missing or empty field.

**Fix:** Compare your JSON to a sibling route file and
[content/README.md](../../content/README.md). Run `pnpm run audit:localize` and
`pnpm dev` to see the stack trace.

## Pre-commit hook is slow

**Cause:** Husky **pre-commit** runs `pnpm run check:pre-commit` (gate runner
`--profile=commit`: eslint, prettier, stylelint, tsc, knip, jscpd,
dependency-cruiser and the other static checks, with no tests, build or e2e).
It also refuses a dirty unstaged/untracked worktree before that gate. The
full tier-2 gate (clean production `build` + Playwright e2e) runs on
**pre-push** and in CI, so the long wait happens there.

**Fix:** Keep the tree clean for the commit. If one static check is slow, run it
alone (for example `pnpm run lint:knip` or `pnpm run lint:dup`). Run
`pnpm run check` before pushing if you want to see the full gate early.
**Agents must never** use `--no-verify`. Humans may skip hooks only in a true
owner-approved emergency.

## Knowledge-memory MCP missing `list_domains` / `list_tags`

**Symptoms:** Cursor tool catalog for `knowledge-memory` lacks `list_domains` or
`list_tags`, or the whole MCP namespace disappears after a kill/upgrade.

**Cause:** Cursor cached an older stdio session, or the MCP process was stopped.
The server source already registers both tools.

**Fix:** Reload MCP servers in Cursor (or restart the agent window) so it
re-reads `.cursor/mcp.json` and starts a fresh
`node …/knowledge-memory/src/server.ts`. Confirm with a tools list that includes
`list_domains` and `list_tags`. Protocol: `.cursor/rules/memory.mdc`; backup:
[knowledge-memory-backup.md](knowledge-memory-backup.md).

## `next/image` and external URLs

**Symptoms:** Build error about unconfigured host for an image URL.

**Cause:** Image `src` must be local under `public/` (paths like `/media/...`)
unless `images.remotePatterns` is added in `next.config.ts` — **not configured
today**.

**Fix:** Put files in `public/media/` and reference `/media/filename` in JSON
([images-and-media.md](../guides/images-and-media.md)).
