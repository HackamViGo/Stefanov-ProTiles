---
kind: standard
id: deployment
title: "Build and deployment"
status: active
created: 2026-11-07
updated: 2026-11-15
owner: human
related:
  - ../plan/product-backlog.md
  - setup.md
  - ../standards/contributing.md
---

## Build and deployment

## What the repository documents

- **Build:** `pnpm run build` runs `rm -rf .next && next build`.
- **Quality gate before merge (local):** `pnpm run check` = gate runner tier 2
  (all checks, frontmatter, audits, one clean `build`, e2e) (see
  [contributing.md](../standards/contributing.md) and Husky in
  [setup.md](setup.md)).
- **Planned hosting:** Decision **D1 — Vercel** (see archived checklist). Domain
  (**D2**) and dev/preview/prod layout (**D4**) —
  [product-backlog.md](../plan/product-backlog.md).

**CI:** GitHub Actions workflow `.github/workflows/quality-gate.yml` runs
`pnpm run check` on push/PR (no secrets required, see [setup.md](setup.md)).

**Vercel** is locked to `pnpm run build` via root `vercel.json`
(`buildCommand`). Quality parity is CI + local Husky — never point Vercel at
`pnpm run check` (kb:bf588f59-02af-4fc7-8ba0-8f797a199ba0).

**Vercel:** enable Corepack for `pnpm@12.18.0`; Node **26.x** per
`engines.node`.

This file does **not** define a production URL or hosting dashboard steps.

## Build artifact (any host)

1. Install dependencies with the pinned pnpm version.
2. Provide environment variables on the host (same keys as
   [`.env.example`](../../.env.example); names may use the host’s “production
   env” UI instead of `.env.local`). See [secrets.md](../standards/secrets.md)
   for public vs server-only keys.
3. Run:

```bash
pnpm run build
pnpm start   # if your host runs Node; Vercel typically runs build for you
```

`next start` is the standard Node production server after `next build` (add a
`start` script in `package.json` when you wire deployment — **not present in
this repository today**).

## Release checklist (generic)

Use this until a host-specific runbook exists:

1. Merge only after `pnpm run check` passes on the release branch.
2. Set or verify production env vars (`INQUIRY_WEBHOOK_URL`, public contact
   vars).
3. Trigger the host’s production deploy from the chosen branch (convention not
   defined in-repo).
4. Smoke-test `/`, `/contacts`, and inquiry submission. With
   `INQUIRY_WEBHOOK_URL` set, Logic delivers a validated HTTPS POST via
   `deliverInquiryWebhook` (missing URL → **503** `not_configured`; delivery
   failures → **502** / **504**).

## Rollback

**Not documented in this repository.** Define rollback with your host (e.g.
Vercel “Redeploy” / instant rollback to a previous deployment) once **D4** is
decided and written up here.

## When this doc should grow

After domain and environments are chosen, add: branch → preview → production
mapping, secret storage, and a step-by-step rollback section. Follow
[templates/runbook.md](../templates/runbook.md) and store host-specific steps
under `docs/runbooks/`.
