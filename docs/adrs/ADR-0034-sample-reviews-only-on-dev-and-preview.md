---
kind: decision
id: ADR-0034
title: "Sample reviews show only on dev and Vercel preview"
status: active
created: 2026-12-13
updated: 2026-12-13
owner: human
---

## Sample reviews show only on dev and Vercel preview

The home reviews are sample text until the owner has real ones
(`docs/superpowers/specs/2026-12-11-home-design.md`). A sample must never
reach production. Each review in `content/home/testimonials.json` carries
`"sample": true` or `false`, and Logic (`src/logic/home/`) drops the sample
ones unless the page renders on dev (`NODE_ENV` is `development`) or on a
Vercel preview (`VERCEL_ENV` is `preview`). The UI never reads the
environment (ESLint forbids `process` there).

The check fails closed: any other environment, a local `next start`, the
Playwright server and an unknown host included, counts as production. With no
review left the reviews box is not rendered and the covers take the full
width (`C14-8`).

## Consequences

Production and the e2e run show no reviews until a real one has
`"sample": false`. To see the samples, use `pnpm dev` or a preview deploy.
A host other than Vercel would need its own preview signal here.
