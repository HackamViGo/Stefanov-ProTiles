---
kind: standard
id: workflows
title: "Agent workflows and gates"
status: active
created: 2026-11-04
updated: 2026-12-08
owner: human
---

## Agent workflows and gates

Tier scripts and tool names live in [gates.md](../reference/gates.md). Hooks call
`check:commit` (pre-commit), `check:push` (pre-push), and commitlint
(commit-msg). CI job `check` runs `check:ci`.

Local quick turn validation: `pnpm run check:stop` (changed files only).

## Gate exceptions

JSON configs cannot carry inline comments. Each `ignore` in `.jscpd.json` is
listed here with its reason:

| Pattern                | WHY                                                                |
| ---------------------- | ------------------------------------------------------------------ |
| `**/node_modules/**`   | Third-party code; duplication is upstream.                         |
| `**/.next/**`          | Next build output; regenerated every build.                        |
| `**/coverage/**`       | Vitest HTML coverage; not hand-authored source.                    |
| `**/.tmp/**`           | Disposable gate/run artefacts.                                     |
| `**/.cursor/rules/**`  | Cursor rule prose; not product TypeScript/CSS.                     |
| `**/.cursor/skills/**` | Agent skill copies; not product source.                            |
| `**/.cursor/memory/**` | Local agent memory dumps.                                          |
| `**/.cursor/plans/**`  | Local planning scratch.                                            |
| `**/.cursor/mcp.json`  | Local MCP wiring file.                                             |
| `**/.agent/**`         | Agent runtime tree.                                                |
| `**/.agents/**`        | Secondary agent metadata tree.                                     |
| `**/.scratch/**`       | Disposable task sandboxes.                                         |
| `**/.artefacts/**`     | Artefact tree; outside jscpd `pattern` (`*.{ts,tsx,js,mjs,css}`).  |
| `**/docs/**`           | Standards repeat phrases by design; jscpd targets code.            |
| `**/public/**`         | Static assets; no TypeScript duplication signal.                   |
| `**/content/**`        | JSON-only data; outside jscpd `pattern` (`*.{ts,tsx,js,mjs,css}`). |
| `**/.USER/**`          | Owner-local notes; never shipped.                                  |
