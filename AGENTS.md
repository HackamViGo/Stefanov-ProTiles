# Agent rules

## Source layout (target)

Canonical layers per [ADR-0003](docs/decisions/ADR-0003-src-layer-architecture.md): **Data** `content/`, **Logic** `src/logic/`, **UI** `src/ui/` + `src/app/`, **contracts** `src/contracts/`. UI must not import Logic.

Until the [src layer migration](docs/plan/src-layer-layout-refactor.md) finishes, the tree may still use **`src/site/`**, **`src/components/`**, **`src/hooks/`**, and **`src/theme/`** for the same roles. Do not treat those as the long-term names in new documentation or rules.

## Package manager

Use **pnpm** for this repository (`pnpm install`, `pnpm run <script>`). See `package.json` `packageManager` and `engines.pnpm`.

## Folder `README.md`

Before you create, edit, or delete files in a directory, check whether that directory contains a `README.md`. If it does, **read it first** — it defines local conventions, mandatory workflows, or exclusions (for example `.scratch/README.md`, `content/` trees, or feature folders). Do not skip this step even if the task seems small.

## Images

- **Product images** (for the site, under `public/`): keep there. Do **not** delete or move anything in `public/` unless the user explicitly asks.
- **Scratch images** (screenshots, QA comparisons, temporary exports): only under `.tmp/`.
- When the related scratch work is finished, delete those `.tmp/` files. Do not commit scratch images.
- “Not yet referenced in code” does **not** mean an image in `public/` is disposable.
