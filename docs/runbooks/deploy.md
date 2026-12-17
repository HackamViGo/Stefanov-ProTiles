---
kind: runbook
id: deploy
title: "Deploy"
status: active
created: 2026-12-17
updated: 2026-12-17
owner: human
---

## Deploy

Verified against code on 2026-12-17.

## Where it runs

- The site deploys to Vercel from `main` only (`docs/reference/gates.md`).
- Previews are not used (`docs/reference/gates.md`, section 8). Do not tell a
  contributor to use Vercel preview deployments.
- The launch version moves to Netlify with the domain (see `PLAN.md`, Launch).
  Until then Vercel is the production host (`vercel.json`).

## Path to production

1. Work lands on `dev` through a pull request.
2. CI job `check` runs `check:ci` (`.github/workflows/quality-gate.yml`, 30-minute
   timeout). It must pass.
3. The owner merges `dev` into `main` with a merge commit. Hooks block a direct
   push to `main`, a force push, a pull-request merge by an agent, and
   `--no-verify`.
4. Vercel deploys `main`.

## Approvals

- The `main` ruleset requires zero approvals (`.github/rulesets/main.json:16`).

## Rollback

- In Vercel: roll back to the previous deployment.
- In git: revert the merge commit on `main` through a pull request.

## Launch checks (before the domain moves)

- `noindex` is still on until launch (`PLAN.md`, Launch).
- No `robots.txt`, sitemap, Open Graph or analytics exist yet (known gaps in
  `docs/agent/start-here.md`).
