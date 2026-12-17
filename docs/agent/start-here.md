---
kind: standard
id: agent-start-here
title: "Start here (for agents)"
status: active
created: 2026-12-17
updated: 2026-12-17
owner: human
---

## Start here (for agents)

Short facts for an agent working in this repo. Verified against code on
2026-12-17. Read the linked file for detail; do not guess.

## What this is

- Stefanov ProTiles: a Next.js site for a tiling business in Varna. Visitors get
  an indicative price, see the price list and projects, and contact the owner.
- Stack: Node 26.13.1 (`.nvmrc`), pnpm 12.18.0, Next 16.4.6. Every dependency is
  pinned to an exact version. Do not upgrade (`package.json:9-11`).
- No backend and no API routes. Contact data comes from two env vars.

## Layers (see ARCHITECTURE.md)

content (JSON) → logic → contracts → UI. Only `readContentJson.ts` and
`listProjectGalleryImages.ts` may use `fs`. Branches differ only by JSON
(calculator, C2-5).

## Work rules

- Work lands on `dev`. The owner merges `dev` into `main`. Do not push to `main`.
- Owner documents, edited only by the owner and Claude: `SPEC.md`, `AGENTS.md`,
  `CLAUDE.md`, `docs/pages/**`, `docs/reference/gates.md`, `docs/adrs/**`.
- Gate files and thresholds change only when the owner asks, with an ADR
  (`docs/reference/gates.md` section 5).
- A decision that is expensive to change is an ADR (`docs/adrs/`, 22 files).
- Fail loud: no empty catch, no `|| true`, one retry then stop (ADR-0024).
- The owner's language is Bulgarian. Repo content (code, docs, commits) is English.
  Site copy is Bulgarian only, in `content/*.json`.

## Commands

- `pnpm exec vitest run <file>`: one test file. There is no `pnpm test`.
- `pnpm run check:stop`: quick check of the changed files, for the inner loop.
- `pnpm run check:commit`: the pre-commit gate (14 gates).
- `pnpm run check:push`: adds coverage thresholds 85/80, TSDoc and gate-adr.
- CI job `check` runs `check:ci` (`.github/workflows/quality-gate.yml`).
- Hooks do not run until `pnpm install` (`package.json:20`).

## Where things are

- Routes: `project.config.json` (route registry) and `src/app/`.
- Pages and rules: `docs/pages/<page>/rules.md`. Tests cite rule IDs with
  `// spec: <ID>`; those IDs must stay (`scripts/checks/spec-ids.ts`).
- Calculator: `docs/reference/calculator.md`.
- Storage keys and security: `docs/reference/storage-and-security.md`.
- Setup, deploy, add a page, contact info: `docs/runbooks/`.
- Gates in detail: `docs/reference/gates.md`.

## Media (owner rule, 2026-12-17)

- Images are AVIF. Videos are WebM.
- Existing WebP, JPG and PNG files in `public/media/` are not yet converted.
- Scratch files go only under `.tmp/`. Never commit them.

## Known gaps (as of 2026-12-17)

- No `robots.txt`, no sitemap, no Open Graph, no analytics.
- All testimonials are `sample: true`, so production shows zero reviews.
- The cross-page content whitelist is not enforced.
- The privacy policy is not linked from the site and does not mention
  localStorage.
- `/proekti` is empty by design: `public/media/projects` does not exist yet.

## Do not trust

- Any description of an inquiry API, webhook, or `src/app/api/`. That code does
  not exist.
