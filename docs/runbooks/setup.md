---
kind: standard
id: setup
title: "Local development setup"
status: active
created: 2026-11-07
updated: 2026-11-15
owner: human
applies_to: ["**"]
related:
  - ../standards/tech-stack.md
  - ../standards/secrets.md
  - ../standards/contributing.md
  - deployment.md
  - troubleshooting.md
  - knowledge-memory-backup.md
  - ../decisions/ADR-0006-knowledge-memory-protocol.md
  - ../../SECURITY.md
---

## Local development setup

## Tool versions

| Tool | Version in repo                                           |
| ---- | --------------------------------------------------------- |
| Node | `>=26.13.1 <27` ([`.nvmrc`](../../.nvmrc) pins `26.13.1`) |
| pnpm | `>=12.18.0 <13` (`packageManager` in `package.json`)      |

Install pnpm if needed: [pnpm installation](https://pnpm.io/installation).

Pin Node with `nvm use` (or your version manager) after cloning.

## Clone and install

```bash
pnpm install
```

`pnpm install` runs the `prepare` script and installs [Husky](https://typicode.github.io/husky/) git hooks.

## Environment variables

1. Copy [`.env.example`](../../.env.example) to **`.env.local`** in the repo root.
2. Set values as described below and in [standards/secrets.md](../standards/secrets.md).

| Variable                    | Required?                                | Where it is read                                                                                       |
| --------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_CONTACT_EMAIL` | No (contacts page hides values if empty) | `readPublicContactInfo()`                                                                              |
| `NEXT_PUBLIC_CONTACT_PHONE` | No                                       | same                                                                                                   |
| `INQUIRY_WEBHOOK_URL`       | **Yes** for a working inquiry POST       | `processInquirySubmission()` → `deliverInquiryWebhook` HTTPS POST; without it **503** `not_configured` |

Never commit real secrets. Types for these keys: [`src/env.d.ts`](../../src/env.d.ts). Tooling-only keys (test registry approval) are documented in [standards/testing.md](../standards/testing.md), not in `.env.example`.

## Run the app

```bash
pnpm dev
```

Production-like check:

```bash
pnpm run check        # lint pipeline + full build
```

## Editor setup (VS Code / Cursor)

**`.vscode/` is gitignored** so editor preferences stay on each machine; a fresh clone does not ship workspace settings. The repo root [`.editorconfig`](../../.editorconfig) enforces UTF-8, LF line endings, and 2-space indentation (`[*.md]` does not trim trailing whitespace). Install these extensions locally:

- **ESLint** (`dbaeumer.vscode-eslint`) — flat config in `eslint.config.mjs` (`eslint.useFlatConfig`: true)
- **Prettier** (`esbenp.prettier-vscode`) — requires [`.prettierrc.json`](../../.prettierrc.json)
- **EditorConfig for VS Code** (`editorconfig.editorconfig`) — optional; applies [`.editorconfig`](../../.editorconfig) in the editor (Prettier still runs on save if configured).
- **Stylelint** (`stylelint.vscode-stylelint`) — site CSS under `src/ui/CSS/`
- **Tailwind CSS IntelliSense** (`bradlc.vscode-tailwindcss`) — entry [`src/ui/CSS/globals.css`](../../src/ui/CSS/globals.css) (imported from [`src/app/layout.tsx`](../../src/app/layout.tsx))

Recommended workspace settings: format on save, ESLint fixes on save, `"eslint.workingDirectories": [{ "mode": "auto" }]`, Stylelint validation on `src/**/*.css`.

## Agent and scratch directories (local only)

| Path        | Role                                                                                                |
| ----------- | --------------------------------------------------------------------------------------------------- |
| `.agent/`   | Task ledger and locks; not in git (see local `.agent/README.md`).                                   |
| `.cursor/`  | Cursor rules (`memory.mdc`, `architecture.mdc`, …), hooks, skills, knowledge-memory DB; not in git. |
| `.scratch/` | Throwaway probe scripts (delete when done).                                                         |
| `.tmp/`     | Scratch outputs and gate logs (not product images).                                                 |
| `.USER/`    | Owner secrets (e.g. test-registry key); never commit or share.                                      |

Tracked agent entry points: [`AGENTS.md`](../../AGENTS.md), [`.cursorrules`](../../.cursorrules), and architecture docs under `docs/decisions/` (including [ADR-0006](../decisions/ADR-0006-knowledge-memory-protocol.md)). Cursor **hook sources** live in git under [`scripts/cursor-hooks/`](../../scripts/cursor-hooks/README.md); `pnpm install` runs `hooks:install` into `.cursor/`. Full `.cursor/skills` and rules stay local. Knowledge-memory MCP is configured in `.cursor/mcp.json` (`KNOWLEDGE_MEMORY_DIR` → `.cursor/memory`). After upgrading MemoryMCP, **reload/restart the MCP server in Cursor** so tools such as `list_domains` / `list_tags` appear. Biweekly backup: [knowledge-memory-backup.md](knowledge-memory-backup.md).

### Hook layers

| Layer              | Owner toggle                                                               | What it does                                                                                          |
| ------------------ | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Ship (git/deploy)  | **Always on** after `pnpm install`                                         | Blocks `--no-verify`, force push, destructive git in Cursor + owner `git` wrapper (`~/.bash_aliases`) |
| Agent (safeguards) | `start hooks` / `stop hooks` → `scripts/owner-hooks.sh` (copy in `.USER/`) | Blocks edits to allowlist, Husky, workflows, lint configs; stop-hook runs targeted `pnpm run` checks  |

During a multi-axis audit the owner may run **`stop hooks`** so agent stop/validation does not interrupt long audits. **Ship hooks stay active**; only the agent layer is disabled. Re-enable with `start hooks` when you want agents blocked from weakening safeguards again.

## Husky hooks

| Hook           | Command                                                    | Effect                                                                                                            |
| -------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **pre-commit** | `pnpm run check:commit` (gate runner tier 1, staged paths) | Path-scoped checks run in parallel; all failures reported at once. Falls back to all files when nothing is staged |
| **pre-push**   | `pnpm run check` (gate runner tier 2)                      | Everything on all files, one clean `build`, then Playwright on that build                                         |

## GitHub Actions

Workflow [`.github/workflows/quality-gate.yml`](../../.github/workflows/quality-gate.yml) runs `pnpm run check` on push/PR to `main`/`master`.

**One-time setup (GitHub repo settings → Secrets and variables → Actions):**

| Secret                      | Value                                                  |
| --------------------------- | ------------------------------------------------------ |
| `TEST_REGISTRY_APPROVE_KEY` | Same material as `.USER/test-registry-approve-key.txt` |

Without the approve key (secret or `.USER/test-registry-approve-key.txt`), `test:registry:check` fails whenever `tests/manifest.lock.json.sig` exists — locally and in CI. Keep the GitHub secret identical to the local key.

Optional: **Settings → Branches → branch protection** → require the **Quality gate** check before merge.

To run the same gate manually before opening a PR: `pnpm run check` (tier 2: all checks, frontmatter, audits, build, e2e). `pnpm run check:light` runs the lighter full-repo set (no build, no e2e). The registry of what runs where is in [`scripts/gates/README.md`](../../scripts/gates/README.md).

## Common follow-ups

- Content/copy workflow: [content-guide.md](../guides/content-guide.md)
- Architecture: [ARCHITECTURE.md](../../ARCHITECTURE.md)
- Troubleshooting: [troubleshooting.md](troubleshooting.md)
