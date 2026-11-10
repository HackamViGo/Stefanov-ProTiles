---
kind: standard
id: setup
title: "Local development setup"
status: draft
created: 2026-11-07
updated: 2026-11-10
owner: human
applies_to: ["**"]
related:
  - ../standards/tech-stack.md
  - ../standards/secrets.md
  - ../standards/contributing.md
  - deployment.md
  - troubleshooting.md
  - ../../SECURITY.md
---

# Local development setup

## Tool versions

| Tool | Version in repo                                        |
| ---- | ------------------------------------------------------ |
| Node | `>=24.22.2 <25` ([`.nvmrc`](../.nvmrc) pins `24.22.2`) |
| pnpm | `>=12.15.0 <13` (`packageManager` in `package.json`)   |

Install pnpm if needed: [pnpm installation](https://pnpm.io/installation).

Pin Node with `nvm use` (or your version manager) after cloning.

## Clone and install

```bash
pnpm install
```

`pnpm install` runs the `prepare` script and installs [Husky](https://typicode.github.io/husky/) git hooks.

## Environment variables

1. Copy [`.env.example`](../.env.example) to **`.env.local`** in the repo root.
2. Set values as described below and in [standards/secrets.md](standards/secrets.md).

| Variable                    | Required?                                | Where it is read                                                                   |
| --------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_CONTACT_EMAIL` | No (contacts page hides values if empty) | `readPublicContactInfo()`                                                          |
| `NEXT_PUBLIC_CONTACT_PHONE` | No                                       | same                                                                               |
| `INQUIRY_WEBHOOK_URL`       | **Yes** for a working inquiry POST       | `processInquirySubmission()` — without it the API returns **503** `not_configured` |

Never commit real secrets. Types for these keys: [`src/env.d.ts`](../src/env.d.ts).

## Run the app

```bash
pnpm dev
```

Production-like check:

```bash
pnpm run check        # lint pipeline + full build
```

## Editor setup (VS Code / Cursor)

Recommended extensions are in [`.vscode/extensions.json`](../.vscode/extensions.json):

- **ESLint** (`dbaeumer.vscode-eslint`) — flat config in `eslint.config.mjs`
- **Prettier** (`esbenp.prettier-vscode`) — requires [`.prettierrc.json`](../.prettierrc.json)
- **Stylelint** (`stylelint.vscode-stylelint`) — site CSS under `src/ui/CSS/`
- **Tailwind CSS IntelliSense** (`bradlc.vscode-tailwindcss`) — entry stylesheet `src/ui/CSS/globals.css` (imported from [`src/app/layout.tsx`](../src/app/layout.tsx))

Workspace settings in [`.vscode/settings.json`](../.vscode/settings.json) turn on format-on-save, ESLint fixes, and Tailwind/Stylelint validation.

## Husky hooks

| Hook           | Command                | Effect                                                                                                                                                                                                  |
| -------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **pre-commit** | `pnpm run check:light` | ESLint (0 warnings), Stylelint, unused CSS scan, `tsc`, knip, jscpd, dependency-cruiser, test registry + bypass gates, Vitest contract buckets, coverage floor, TSDoc, content-layout, placement checks |
| **pre-push**   | `pnpm run build`       | Full Next.js production build                                                                                                                                                                           |

To run the same gate manually before opening a PR: `pnpm run check:light` (or `pnpm run check` including build).

## Common follow-ups

- Content/copy workflow: [content-guide.md](../guides/content-guide.md)
- Architecture: [ARCHITECTURE.md](../ARCHITECTURE.md)
- Troubleshooting: [troubleshooting.md](troubleshooting.md)
