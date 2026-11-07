---
kind: standard
id: refactor-report
title: "Atomic structure refactor — final report"
status: active
created: 2026-11-05
updated: 2026-11-05
owner: human
related:
  - ../../ARCHITECTURE.md
  - ../../UI-LOGIC-DATA.md
  - ../../TREE.md
---

# Atomic structure refactor — final report

> **Note (2026-11-07):** Historical commit narrative below. The calculator feature was later removed from the repo; `/calculator` is not a public route.

Branch: `refactor/atomic-structure`  
Date: 2026-11-05

## 1. Already done (skipped)

Phases 0–6 from the earlier atomic refactor on `main` were already complete:

- Atomic folders (`atoms` / `molecules` / `organisms/*` / `templates`)
- No `*PageBody*`, no `FinalCta` / `PriceListCta` / `NotePanel`
- `HomeTemplate` → `HomePageTemplate`
- Hooks in `src/hooks/`; theme CSS-only
- Footer in `content/footer.json`; catalog in `content/list-of-prices.json`; page heroes in `content/page-hero.json`; home sections in `content/home-hero.json`; price list UI copy in `pricing-page.json`
- Section ids from view models
- SEV=`error` in ESLint and dependency-cruiser
- `/design` kept as development-only (`notFound()` when `NODE_ENV !== "development"`)
- Bathroom calculator MVP already present (not a stub)

## 2. Done on this branch (by commit)

| Commit    | Change                                                                                                                                                                                                                       |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `a0a9fc1` | Moved calculator UI out of `app/` into molecules/organisms/hooks; introduced `src/contracts/calculator/*` and server action door                                                                                             |
| `bd4528b` | Page view models in `src/contracts/`; document titles via `content/site-meta.json`; `PriceCatalogSection` → molecule + `PriceCatalogBlocks`; renamed rule to `ui-types-from-logic`; removed legacy `.dependency-cruiser.mjs` |
| `0313dd6` | Husky pre-commit (`typecheck && lint && arch`); `.cursor/rules/architecture.mdc` updated for contracts/hooks/calculator                                                                                                      |

## 3. Decisions taken without asking

- **Calculator:** kept the bathroom MVP (structure aligned with Atomic Design + contracts + server action). Did not rewrite to a stub.
- **`/design`:** left in place, production-gated with `notFound()`.
- **`PriceCatalogSection`:** demoted to `molecules/` so `PriceCatalogBlocks` can compose it without organism→organism imports. Interleaved price-list panel CTAs live in `PriceCatalogBlocks` (same markup/classes as the former `CtaBanner` panel variant).
- **`CtaBanner`:** section variant only (home). Panel CTA folded into catalog blocks.
- **`src/contracts`:** types for all page view models; pure bathroom flow helpers stay under `contracts/calculator/` so hooks and server actions share them without UI↔Logic type imports.
- **`ServicesGrid`:** kept `home` / `page` variants (2 variants, not bloated).
- **Refactor prompt pack:** archived under `.artefacts/archive/` (gitignored; reference only; not part of the app).

## 4. Unfinished / none

Nothing required by the goal checklist remains open. Historical refactor docs live in `.artefacts/archive/` (local only).

## 5. Manual checks for a human

- Light / dark / system theme persistence and first paint
- Mobile header menu open/close and focus
- Contacts inquiry form submit (success + validation errors)
- Calculator bathroom flow steps and estimate display
- Visual scan of price-list catalog + interleaved calculator CTAs after the panel move

## 6. Ideas for later (not done)

- Zod validation of `content/*.json`
- Group `content/` into subfolders
- Automated tests for loaders and calculator estimate
- Storybook for atoms/molecules
- Rename `Hero` / `PageHero` for clearer naming
- Scope `readContentJson` paths to silence Turbopack tracing warning

## Verification evidence

- `pnpm run check` — pass (typecheck, lint, arch, build)
- `pnpm run arch` — zero violations; `ui-types-from-logic` at `error`; `no-circular` at `error`; `no-orphans` warn with contracts/app excluded as configured
- Cyrillic grep on `src/components` + `src/app` — empty
- No `.ts`/`.tsx` under `src/theme/`
- Components/hooks do not import `src/site`
- HTTP 200 for: `/`, `/services`, `/projects`, `/price-list`, `/about-us`, `/privacy-policy`, `/contacts`, `/calculator`
