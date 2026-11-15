# Scripts

- **Incident:** `stop-dev.mjs` with shebang before JSDoc → `check-tsdoc` missing `@file`; drop shebang (run via `node`), one-line `@file`, no `@type` casts

## Keep this folder tidy

- **One concern → one folder** (or one root file if it is a single shared tool). Name the folder after what it does (`css-audit`, `content-audit`), not a vague word like `audit` or `utils`.
- **CLI entry lives inside that folder**, not in `scripts/` root. Root stays for rare cross-cutting tools only.
- **Add a short README in every new folder** (what / how to run). Update this file when you add or rename a folder.
- Prefer English file and folder names. Do not dump scratch or one-off experiments here.
- Temporary / one-off scripts go in repo-root `.scratch/` (gitignored), never under `scripts/`.

## Layout

### `gates/`

Single registry + runner for quality checks (tiers 0/1/2 and `profile=light`). See [gates/README.md](gates/README.md). Package scripts `check:light` / `check` call `tsx scripts/gates/run.ts`.

### `architecture/`

Shared canonical lists (`pageSlugs.ts`) imported by multiple `check-*.ts` layout gates; drift tests live in `tests/gates/pathListDrift.test.ts`.

### `css-audit/`

Design-token and site-CSS gates: unused/near-dupe tokens, tier leaks, CSS ownership, unused selectors. Run via `pnpm run audit:design-tokens` and `pnpm run lint:css-unused`.

### `content-audit/`

Content-architecture scan and page-loader smoke for `content/` + `src/logic`. Run via `pnpm run audit:localize`.

### `check-tsdoc.ts` (root)

Standalone TSDoc coverage check used by `pnpm run check:tsdoc` and `pnpm run check:light` (alias `lint:gate`). Not an audit suite — stays at root until it grows into its own folder.

### `check-next-typescript.ts` (root)

Runs the Next.js `tsconfig` TypeScript plugin (codes `71001`–`71011`), including client-entry serializable props (`71007`). Plain `tsc` and ESLint do not surface these; the IDE does. Wired into `check:light` via `pnpm run check:next-typescript`.

### `frontmatter/` + `validate-frontmatter.ts` (root)

Requires frontmatter on every repo `.md` except `AGENTS.md`, `README.md`, `.cursor/**`, and `.artefacts/**`. Loads `docs/schemas/<kind>.schema.yaml` when present, else `document.schema.yaml`, and checks two-way `related` for `.md` targets. Helpers live in `frontmatter/`; CLI entry is root `validate-frontmatter.ts`. Run via `pnpm run check:frontmatter`.

### `stop-dev.mjs` (root)

Stops local Next.js / `pnpm run dev` processes for this repo (PID-based). Run via `pnpm stop`.

### `cursor-hooks/`

Tracked Cursor hook sources (ship git guard + agent safeguard guard). Install: `pnpm run hooks:install`. See [cursor-hooks/README.md](cursor-hooks/README.md).

### `owner-hooks.sh` (root)

Owner copy of `.USER/owner-hooks.sh` — toggles **agent** hooks only; ship hooks stay merged. Sync to `.USER/` after edits.

### `check-bypass-annotations.ts` (root)

Fails on unallowlisted bypass comments in `src/`, `scripts/`, and `tests/`. The only sanctioned escapes are rows in `scripts/bypass-allowlist.json` (each needs a non-empty `note`). Run via `pnpm run check:bypass-annotations` (part of `check:light`).

### `check-test-registry.ts` / `approve-test-registry.ts` (root)

Inventory gate for `tests/**/*.test.ts` plus an optional owner ed25519 signature in `tests/manifest.lock.json.sig` (verified with the committed public key; new tests need no approval). See [testing.md](../docs/standards/testing.md). Run via `pnpm run test:registry:check` and `pnpm run test:registry:approve` (owner private key required).
