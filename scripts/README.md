# Scripts

- **Incident:** `stop-dev.mjs` with shebang before JSDoc → `check-tsdoc` missing
  `@file`; drop shebang (run via `node`), one-line `@file`, no `@type` casts
  (kb:4fb504f1-f1d8-4716-bb50-edd593afccf6)
- **Incident:** jscpd CLI bootstrap clones across `check-*.ts` →
  `scripts/cli/runCheckCli.ts` (kb:0764b05f-dace-45c4-86d4-e3ed69d6cc78)
- **Incident:** jscpd walkFiles bypass ↔ registry →
  `scripts/cli/walkDirectory.ts` (kb:b0e18693-34bd-4d2b-9ecd-247747f57f5b)
- **Incident:** ARCH-001 depcruise only `src` → expand `includeOnly` + cruise
  inputs to tests/scripts/`*.config.ts` (kb:370d69c4-832b-434d-a06b-92381d3fbc15)
- **Incident:** gate empty-list `--cache`/`process.exit(0)` + dirty pre-commit →
  skip invoke / full `pnpm run check` (kb:0235b03c-c6ed-4ea3-b8e5-23c0dd17e0b1)
- **Incident:** coverage-floor 0% on new `check-commitlint` /
  `check-json-parse` → Vitest fixtures under `tests/gates/`
  (kb:b9a94643-d1d3-47b1-9729-655b9d65470f)

## Keep this folder tidy

- **One concern → one folder** (or one root file if it is a single shared tool).
  Name the folder after what it does (`css-audit`, `content-audit`), not a vague
  word like `audit` or `utils`.
- **CLI entry lives inside that folder**, not in `scripts/` root. Root stays for
  rare cross-cutting tools only.
- **Add a short README in every new folder** (what / how to run). Update this
  file when you add or rename a folder.
- Prefer English file and folder names. Do not dump scratch or one-off
  experiments here.
- Temporary / one-off scripts go in repo-root `.scratch/` (gitignored), never
  under `scripts/`.

## Layout

### `gates/`

Single registry + runner for quality checks (tiers 0/1/2 and `profile=light`).
See [gates/README.md](gates/README.md). Package scripts `check:light` / `check`
call `tsx scripts/gates/run.ts`.

### New guardrail helper folders

`tools/`, `lint-matrix/`, `secrets-scan/`, `editorconfig-check/`,
`github-protection/`, `bypass-scan/` — strict-guardrails-22 helpers (actionlint
pin, coverage matrix, scanners). Wire into `gates/registry.ts` only after owner
`stop hooks`. See each folder README.

### `architecture/`

Shared canonical lists (`pageSlugs.ts`) imported by multiple `check-*.ts` layout
gates; drift tests live in `tests/gates/pathListDrift.test.ts`.

### `css-audit/`

Design-token and site-CSS gates: unused/near-dupe tokens, tier leaks, CSS
ownership, unused selectors. Run via `pnpm run audit:design-tokens` and
`pnpm run lint:css-unused`.

### `content-audit/`

Content-architecture scan and page-loader smoke for `content/` + `src/logic`.
Run via `pnpm run audit:localize`.

### `check-tsdoc.ts` (root)

Standalone TSDoc coverage check used by `pnpm run check:tsdoc` and
`pnpm run check:light` (alias `lint:gate`). Not an audit suite — stays at root
until it grows into its own folder.

### `check-next-typescript.ts` (root)

Runs the Next.js `tsconfig` TypeScript plugin (codes `71001`–`71011`), including
client-entry serializable props (`71007`). Plain `tsc` and ESLint do not surface
these; the IDE does. Wired into `check:light` via
`pnpm run check:next-typescript`.

### `frontmatter/` + `validate-frontmatter.ts` (root)

Requires frontmatter on every repo `.md` except `AGENTS.md`, `README.md`,
`.cursor/**`, and `.artefacts/**`. Loads `docs/schemas/<kind>.schema.yaml` when
present, else `document.schema.yaml`, and checks two-way `related` for `.md`
targets. Helpers live in `frontmatter/`; CLI entry is root
`validate-frontmatter.ts`. Run via `pnpm run check:frontmatter`.

### `stop-dev.mjs` (root)

Stops local Next.js / `pnpm run dev` processes for this repo (PID-based). Run
via `pnpm stop`.

### `cursor-hooks/`

Tracked Cursor hook sources (ship git guard + agent safeguard guard). Install:
`hooks:merge` (archived manifests). See [archive/cursor-hooks/README.md](archive/cursor-hooks/README.md).

### `owner-hooks.sh` (root)

Owner copy of `.USER/owner-hooks.sh` — toggles **agent** hooks only; ship hooks
stay merged. Sync to `.USER/` after edits.

### `check-bypass-annotations.ts` (root)

Fails on unallowlisted bypass comments in `src/`, `scripts/`, and `tests/`. The
only sanctioned escapes are rows in `scripts/bypass-allowlist.json` (each needs
a non-empty `note`). Run via `pnpm run check:bypass-annotations` (part of
`check:light`).

### `check-test-assertion-floor.ts` (root)

Fails when `it(` / `expect(` counts in any `tests/**/*.test.ts` drop relative to
`git show HEAD:<path>`. New test files (no HEAD blob) are allowed. Deleted HEAD
tests fail. Run via `pnpm run check:test-assertion-floor`. See
[testing.md](../docs/standards/testing.md).
