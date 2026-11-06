# Scripts

## Keep this folder tidy

- **One concern → one folder** (or one root file if it is a single shared tool). Name the folder after what it does (`css-audit`, `content-audit`), not a vague word like `audit` or `utils`.
- **CLI entry lives inside that folder**, not in `scripts/` root. Root stays for rare cross-cutting tools only.
- **Add a short README in every new folder** (what / how to run). Update this file when you add or rename a folder.
- Prefer English file and folder names. Do not dump scratch or one-off experiments here.
- Temporary / one-off scripts go in repo-root `.scratch/` (gitignored), never under `scripts/`.

## Layout

### `css-audit/`

Design-token and site-CSS gates: unused/near-dupe tokens, tier leaks, CSS ownership, unused selectors. Run via `npm run audit:design-tokens` and `npm run lint:css-unused`.

### `content-audit/`

Content-architecture scan and page-loader smoke for `content/` + `src/site`. Run via `npm run audit:localize`.

### `check-tsdoc.ts` (root)

Standalone TSDoc coverage check used by `npm run check:tsdoc` / `lint:gate`. Not an audit suite — stays at root until it grows into its own folder.

### `validate-frontmatter.ts` (root)

Requires frontmatter on every repo `.md` except `AGENTS.md`, `README.md`, `.cursor/**`, and `.artefacts/**`: base shape from `document.schema.yaml`, then `docs/schemas/<kind>.schema.yaml` when that kind has a template pair. Run via `npm run check:frontmatter`.
