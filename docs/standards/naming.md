---
kind: standard
id: naming
title: "Names — files, folders, code"
status: active
created: 2026-11-04
updated: 2026-11-15
owner: human
applies_to: ["**"]
related:
  - ../../ARCHITECTURE.md
  - ../../DESIGN-SYSTEM.md
  - decisions.md
  - testing.md
  - ../guides/images-and-media.md
---

## Names

How folders, files, and code are named. Where each folder sits is in
`ARCHITECTURE.md`. Screen appearance and token names are in `DESIGN-SYSTEM.md`.

Names are English. No spaces, no Cyrillic, no underscores. No abbreviations: not
`btn`, not `calc`.

## Repository identity

Use the right name in the right layer. Do not rename the public marketing brand
to match the GitHub slug.

| Layer                     | Canonical name                 | Example                                           |
| ------------------------- | ------------------------------ | ------------------------------------------------- |
| GitHub repository         | `HackamViGo/Stefanov-ProTiles` | `https://github.com/HackamViGo/Stefanov-ProTiles` |
| Local clone folder        | `Stefanov-ProTiles`            | `.../Projects/Stefanov-ProTiles`                  |
| npm `package.json` `name` | `stefanov-protiles`            | lowercase; not the GitHub display casing          |
| Public site / JSON copy   | `Stefanov ProTiles`            | `content/site/site-meta.json` → `siteName`        |

The old workspace folder name `StefanovBlueprint` is retired and must not appear
in new docs or tooling paths.

## Folders

kebab-case. Names already given are not renamed: `content`, `src`, `components`,
`atoms`, `molecules`, `organisms`, `templates`, `app`, `site`, `inquiry`,
`docs`, `standards`, `schemas`.

**Legacy:** the old top-level `theme/` folder name is retired after the
src-layer refactor; theme UI lives under `src/ui/` (e.g. `ThemeMenu`,
`ThemeBootInlineScript`). Do not recreate `src/**/theme/` folders.

A new folder carries one concept. `utils`, `helpers`, `common`, and `misc` are
not used.

## Files

| What             | Form                                                       | Example                                                                  |
| ---------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------ |
| Component        | PascalCase, one name per file, matches the export          | `src/ui/components/atoms/Button.tsx`                                     |
| Page and route   | kebab-case folder, fixed file name                         | `src/app/price-list/page.tsx`, `src/app/api/inquiry/route.ts`            |
| Logic and script | kebab-case                                                 | `src/logic/price-list/loadPriceListPage.ts`, `scripts/check-tsdoc.ts`    |
| Data             | one English name, as in the tree                           | `content/site/list-of-prices.json`, `content/price-list/…`               |
| Style and config | as in the tree                                             | `src/ui/CSS/tokens.css`                                                  |
| Standard         | kebab-case, `id` = the name without `.md`                  | `docs/standards/naming.md`                                               |
| Schema           | kebab-case, suffix `.schema.yaml` when it is a JSON schema | `docs/schemas/document.schema.yaml`, `docs/schemas/decision.schema.yaml` |
| Doc template     | kebab-case, name matches registered `kind`                 | `docs/templates/decision.md`                                             |
| Decision         | `ADR-NNNN-kebab-title.md`                                  | `docs/adrs/ADR-0006-knowledge-memory-protocol.md`                        |
| Test             | the code file's name plus `.test.ts`, under `tests/`       | `tests/logic/site/parseSiteMeta.test.ts`                                 |

**Media** (`public/media/` folders and file stems): lowercase kebab-case only.
Details and agent rename duty:
[images-and-media.md](../guides/images-and-media.md).

Every repo `.md` file (except exemptions in `document.schema.yaml`) carries YAML
frontmatter that satisfies `docs/schemas/document.schema.yaml`.

A document type that people fill from a template is a pair:
`docs/templates/<kind>.md` and `docs/schemas/<kind>.schema.yaml`. The per-kind
schema is stricter (fixed `kind`, no unknown frontmatter keys). Example: ADRs
use `decision.md` and `decision.schema.yaml` (see `decisions.md`).

The TSDoc standard pairs `docs/standards/tsdoc.md` with
`docs/schemas/tsdoc-tags.yaml` for code comments (`check-tsdoc.ts`), not
frontmatter on `.md` files.

`page.tsx`, `route.ts`, `layout.tsx`, `loading.tsx`, `error.tsx`, and
`not-found.tsx` are reserved Next names. They have a default export. Every other
file has a named export and no default export.

The prices route is `price-list`. The prices file is `pricelist.json`. There is
no third spelling.

An `index.ts` that re-exports a folder is not used. The import path shows the
level.

## Code

A component is named as in the design system: `Button`, `FieldError`,
`BrandLockup`, `PriceRow`. The file, the type, and the export carry that name.

A function is camelCase and starts with a verb. `readPricelist`, `sendInquiry`.

A type and an interface are PascalCase. A prop is camelCase.

A constant is camelCase. It is not written in capitals with underscores.

A JSON key is camelCase. A nested Data file name matches its folder (e.g. branch
files under a feature folder use the same kebab-case stem as the file).

## Tokens

A color, type, radius, shadow, and spacing name is kebab-case and is recorded in
`DESIGN-SYSTEM.md`. The Tailwind class carries the same name. Which of two names
remains the only one, when they duplicate, is decided there, not here.
