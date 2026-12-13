---
kind: standard
id: troubleshooting
title: "Troubleshooting"
status: active
created: 2026-11-07
updated: 2026-12-11
owner: human
related:
  - setup.md
  - ../standards/contributing.md
  - ../guides/images-and-media.md
---

## Troubleshooting

## TypeScript: Next.js route types missing

**Symptoms:** Errors about `.next/types` or missing generated types after a
fresh clone.

**Fix:** Generate them once:

```bash
pnpm dev
```

or

```bash
pnpm run build
```

`tsconfig.json` includes `.next/types/**/*.ts` and `.next/dev/types/**/*.ts`
when present. Only `pnpm run build` (in `check:ci`) clears `.next` before a
production compile. Run `pnpm dev` or `pnpm run build` once so route types exist
before running `pnpm run lint:types` alone. See
[typescript standard](../standards/typescript.md).

## ESLint fails on a clean clone

**Symptoms:** `eslint` errors immediately after `git clone` before
`pnpm install`.

**Fix:**

```bash
pnpm install
```

ESLint uses `typescript-eslint` project service and plugins from `node_modules`.
The workspace must be installed; enable flat config in the VS Code ESLint
extension (`eslint.useFlatConfig`: true). **`.vscode/` is gitignored** — add
that setting in your user or local workspace settings (see [setup.md](setup.md)
editor section).

If the editor still lints the wrong cwd, set
`"eslint.workingDirectories": [{ "mode": "auto" }]`.

## pnpm peer warning: `eslint-plugin-jsx-a11y` and ESLint 10

**Symptoms:** Install prints a peer dependency warning:
`eslint-plugin-jsx-a11y@6.10.2` expects ESLint ^9 while the repo uses ESLint 10.

**Expected:** This repo allows that mismatch in
[`pnpm-workspace.yaml`](../../pnpm-workspace.yaml)
(`peerDependencyRules.allowedVersions`). The plugin is wired in
[`eslint.config.mjs`](../../eslint.config.mjs). Revisit when jsx-a11y ships
official ESLint 10 support (see comment in `pnpm-workspace.yaml`).

## Contacts submit shows the unavailable notice

**Expected:** Step 3 keeps The Hook client-only: valid submit shows
`submitUnavailableBg` from `content/contacts/contacts.json` with no network
request. Real delivery is a later task ([contacts-spec.md](../reference/contacts-spec.md)
`K3-3`).

## Loader throws on JSON edit

**Cause:** A content parser rejected a missing or empty field.

**Fix:** Compare your JSON to a sibling route file and
[content/README.md](../../content/README.md). Run `pnpm dev` to see the stack
trace.

## Pre-commit hook is slow

**Cause:** Husky **pre-commit** runs `pnpm run check:commit` (Prettier, ESLint,
stylelint, markdownlint, `tsc`, knip, jscpd, dependency-cruiser, frontmatter,
secrets scan, editorconfig, spec-ids, contracts-ceiling — no tests, build or
e2e). The full gate with coverage, TSDoc, build, and Playwright runs on
**pre-push** (`check:push` / `check:ci`) and in CI.

**Fix:** Keep the tree clean for the commit. If one static check is slow, run it
alone (for example `pnpm run lint:knip` or `pnpm run lint:dup`). Run
`pnpm run check:push` before pushing if you want coverage and TSDoc locally.
**Agents must never** use `--no-verify`. Humans may skip hooks only in a true
owner-approved emergency.

## `next/image` and external URLs

**Symptoms:** Build error about unconfigured host for an image URL.

**Cause:** Image `src` must be local under `public/` (paths like `/media/...`)
unless `images.remotePatterns` is added in `next.config.ts` — **not configured
today**.

**Fix:** Put files in `public/media/` and reference `/media/filename` in JSON
([images-and-media.md](../guides/images-and-media.md)).

## Dev server on a phone: page loads, buttons do nothing

**Symptoms:** `http://192.168.68.x:3000` opens on a phone, but the ☰ menu and
other buttons do not react. The `pnpm dev` log shows
`Blocked cross-origin request to Next.js dev resource /_next/hmr`.

**Cause:** Next.js 16 blocks its dev-only resources for any host other than
`localhost` unless the host is listed in `allowedDevOrigins`. Without them the
page never becomes interactive (no hydration).

**Fix:** `next.config.ts` lists `192.168.68.*` (one `*` matches one part of the
address). For another network range add it there, then restart `pnpm dev`; the
setting is read only at start. Steps: [setup.md](setup.md), "Open it on a
phone".

## Agent commits fail: "Author identity unknown"

**Symptoms:** `git commit` stops with `Please tell me who you are` in the
`agents` profile.

**Cause:** The `agents` profile has no git identity configured.

**Fix:** Do not change the git config. Pass the identity for that command only:
`GIT_AUTHOR_NAME="Claude Code" GIT_AUTHOR_EMAIL="noreply@anthropic.com"
GIT_COMMITTER_NAME="Claude Code" GIT_COMMITTER_EMAIL="noreply@anthropic.com"`
before `git commit`, as the earlier commits did.

## `pnpm run build` breaks a running dev server

**Symptoms:** The dev server starts failing right after a build or an e2e run.

**Cause:** `build` starts with `rm -rf .next`, the folder the dev server uses.

**Fix:** Run builds and e2e in a separate git worktree (for example under
`/home/agents/audit-clone-wt/`), never in the checkout that serves `pnpm dev`.

## E2E: header or contacts call tests skip or fail

**Symptoms:** Call-button tests are skipped, or the header has no phone.

**Cause:** `NEXT_PUBLIC_CONTACT_PHONE` is read at build time and by the tests.

**Fix:** Set it for both steps (CI does, ADR-0019):
`NEXT_PUBLIC_CONTACT_PHONE=0894235435 pnpm run build`, then
`NEXT_PUBLIC_CONTACT_PHONE=0894235435 pnpm exec playwright test <file>`.
Playwright serves the build on port 3099 (`PLAYWRIGHT_PORT`).

## Push fails on TSDoc after a clean commit

**Symptoms:** The commit hook passes, the push hook fails in `lint:tsdoc`
(`missing summary`, `missing @returns`, `@file must be one line`).

**Cause:** TSDoc is checked only on push (`check:push`), not on commit.

**Fix:** Every exported type and each of its fields gets a `/** ... */` line,
exported functions get `@returns` and, when they throw, `@throws {Error}`, and
`@file` stays on one line. Run `pnpm run lint:tsdoc` before pushing.

## ESLint `max-lines-per-function` on a Playwright `describe`

**Symptoms:** The commit hook fails on a long `test.describe` callback.

**Fix:** Split the tests into more `describe` blocks or move measuring code to
`tests/e2e/helpers/`. Do not raise the limit.
