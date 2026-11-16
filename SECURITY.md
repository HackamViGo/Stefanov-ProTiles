---
kind: standard
id: security
title: "Security"
status: active
created: 2026-11-07
updated: 2026-11-15
owner: human
related:
  - docs/standards/secrets.md
  - docs/runbooks/setup.md
  - docs/decisions/ADR-0005-nonce-csp-dynamic-rendering.md
---

## Security

## Reporting vulnerabilities

This repository does **not** yet define a dedicated security contact (email,
GitHub private advisory policy, or bug bounty). If the repo becomes public, add
a reporting channel here and in the hosting provider settings.

Until then, report serious issues to the **repository owner** through your
agreed private channel.

## Secrets and personal data

- Do not commit API keys, webhook URLs, or `.env.local`.
- Policy for secrets and inquiry personal data:
  [docs/standards/secrets.md](docs/standards/secrets.md).
- Environment variables: [`.env.example`](.env.example) and
  [docs/runbooks/setup.md](docs/runbooks/setup.md).

## Application surface

- Inquiry submissions go through
  [`src/app/api/inquiry/route.ts`](src/app/api/inquiry/route.ts) into Logic
  validation and **https** webhook delivery. **`INQUIRY_WEBHOOK_URL` must be
  set** or the API returns **503** `not_configured`.
- **CSP (nonce):** [`src/proxy.ts`](src/proxy.ts) sets a per-request
  `Content-Security-Policy` with `script-src 'self' 'nonce-…' 'strict-dynamic'`
  (plus `'unsafe-eval'` in development only). There is **no** `'unsafe-inline'`
  in `script-src`. Next.js applies the request nonce to framework inline
  scripts; the theme boot script receives the same nonce via `headers()`. See
  [ADR-0005](docs/decisions/ADR-0005-nonce-csp-dynamic-rendering.md).
- **CSP exception — styles:** `style-src 'self' 'unsafe-inline'` stays because
  Motion and React inline `style` attributes cannot carry nonces.
- Other security headers (frame denial, nosniff, referrer, permissions) and
  `poweredByHeader: false` remain in [`next.config.ts`](next.config.ts).
- UI must not read `process.env` (enforced by ESLint).

## Dependencies

Run `pnpm install --frozen-lockfile` in CI. Commit `pnpm-lock.yaml` with pin
changes. Before merge: `pnpm audit --prod` and review `pnpm audit` for dev
tooling — see [tech-stack.md](docs/standards/tech-stack.md). Add
`.github/dependabot.yml` (weekly npm) per axis report.
