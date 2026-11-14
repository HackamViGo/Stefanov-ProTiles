---
kind: standard
id: security
title: "Security"
status: draft
created: 2026-11-07
updated: 2026-11-07
owner: human
related:
  - docs/standards/secrets.md
  - docs/runbooks/setup.md
---

## Security

## Reporting vulnerabilities

This repository does **not** yet define a dedicated security contact (email, GitHub private advisory policy, or bug bounty). If the repo becomes public, add a reporting channel here and in the hosting provider settings.

Until then, report serious issues to the **repository owner** through your agreed private channel.

## Secrets and personal data

- Do not commit API keys, webhook URLs, or `.env.local`.
- Policy for secrets and inquiry personal data: [docs/standards/secrets.md](docs/standards/secrets.md).
- Environment variables: [`.env.example`](.env.example) and [docs/runbooks/setup.md](docs/runbooks/setup.md).

## Application surface

- Inquiry submissions go through [`src/app/api/inquiry/route.ts`](src/app/api/inquiry/route.ts) into Logic validation and **https** webhook delivery. **`INQUIRY_WEBHOOK_URL` must be set** or the API returns **503** `not_configured`. Security headers (CSP, frame denial, nosniff, referrer, permissions) are set in [`next.config.ts`](next.config.ts).
- UI must not read `process.env` (enforced by ESLint).

## Dependencies

Run `pnpm install --frozen-lockfile` in CI. Commit `pnpm-lock.yaml` with pin changes. Before merge: `pnpm audit --prod` and review `pnpm audit` for dev tooling — see [tech-stack.md](docs/standards/tech-stack.md). Add `.github/dependabot.yml` (weekly npm) per axis report.
