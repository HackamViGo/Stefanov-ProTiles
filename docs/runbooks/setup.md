---
kind: standard
id: setup
title: "Local development setup"
status: active
created: 2026-11-07
updated: 2026-12-16
owner: human
applies_to: ["**"]
related:
  - ../standards/secrets.md
  - ../standards/contributing.md
  - deployment.md
  - troubleshooting.md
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

`pnpm install` runs the `prepare` script and installs
[Husky](https://typicode.github.io/husky/) git hooks.

## Environment variables

1. Copy [`.env.example`](../../.env.example) to **`.env.local`** in the repo
   root.
2. Set values as described below and in
   [standards/secrets.md](../standards/secrets.md).

| Variable                    | Required?                                               | Where it is read          |
| --------------------------- | ------------------------------------------------------- | ------------------------- |
| `NEXT_PUBLIC_CONTACT_PHONE` | No (the call button hides if empty)                     | `readPublicContactInfo()` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | No (the form shows the "not available" notice if empty) | `readPublicContactInfo()` |

Never commit real secrets. Types for these keys:
[`src/env.d.ts`](../../src/env.d.ts). Tooling-only keys (test registry approval)
are documented in [standards/testing.md](../standards/testing.md), not in
`.env.example`.

## Run the app

```bash
pnpm dev
```

The dev server listens on every address (`--hostname 0.0.0.0`, port 3000).
On this computer open `http://localhost:3000`. In Claude Code the `dev` entry of
the local `.claude/launch.json` starts the same command in the Browser pane.

### Open it on a phone (same Wi-Fi)

1. Start `pnpm dev` as above.
2. Find the computer's address on the home network: `hostname -I` (today
   `192.168.68.105`).
3. On the phone, on the same Wi-Fi, open `http://<that address>:3000`.

`next.config.ts` allows `192.168.68.*` in `allowedDevOrigins`; without it the
page loads but no button works (see troubleshooting, "Dev server on a phone").
If the router moves to another network range, add that range there and restart
`pnpm dev`.

Production-like check:

```bash
pnpm run check:ci     # full gate: check:push + build + e2e
```

## Editor setup (VS Code)

**`.vscode/` is gitignored** so editor preferences stay on each machine; a fresh
clone does not ship workspace settings. The repo root
[`.editorconfig`](../../.editorconfig) enforces UTF-8, LF line endings, and
2-space indentation (`[*.md]` does not trim trailing whitespace). Install these
extensions locally:

- **ESLint** (`dbaeumer.vscode-eslint`) — flat config in `eslint.config.mjs`
  (`eslint.useFlatConfig`: true)
- **Prettier** (`esbenp.prettier-vscode`) — requires
  [`.prettierrc.json`](../../.prettierrc.json)
- **EditorConfig for VS Code** (`editorconfig.editorconfig`) — optional; applies
  [`.editorconfig`](../../.editorconfig) in the editor (Prettier still runs on
  save if configured).
- **Stylelint** (`stylelint.vscode-stylelint`) — site CSS under `src/ui/CSS/`
- **Tailwind CSS IntelliSense** (`bradlc.vscode-tailwindcss`) — entry
  [`src/ui/CSS/globals.css`](../../src/ui/CSS/globals.css) (imported from
  [`src/app/layout.tsx`](../../src/app/layout.tsx))

Recommended workspace settings: format on save, ESLint fixes on save,
`"eslint.workingDirectories": [{ "mode": "auto" }]`, Stylelint validation on
`src/**/*.css`.

## Agent and scratch directories (local only)

| Path        | Role                                                |
| ----------- | --------------------------------------------------- |
| `.scratch/` | Throwaway probe scripts (delete when done).         |
| `.tmp/`     | Scratch outputs and gate logs (not product images). |
| `.USER/`    | Owner secrets; never commit or share.               |

Tracked agent entry points: [`AGENTS.md`](../../AGENTS.md),
[`CLAUDE.md`](../../CLAUDE.md), the skills in `.claude/skills/`, the subagents
in `.claude/agents/` and the hooks in `.claude/hooks/` (ADR-0028). What each
hook does: [gates.md](../reference/gates.md), section 5.

## Husky hooks

Canonical gate commands:
[docs/reference/gates.md](../reference/gates.md). After `pnpm install`, Husky
runs `pnpm run check:commit` on commit and `pnpm run check:push` on push.

## GitHub Actions

Workflow
[`.github/workflows/quality-gate.yml`](../../.github/workflows/quality-gate.yml)
runs `pnpm run check:ci` on every push (all branches) and pull request. No CI
secrets required.
Optional: require the **Quality gate** check in branch protection.

## Common follow-ups

- Content/copy workflow: [content-guide.md](../guides/content-guide.md)
- Architecture: [ARCHITECTURE.md](../../ARCHITECTURE.md)
- Troubleshooting: [troubleshooting.md](troubleshooting.md)
