# Agent rules

## Package manager

Use **pnpm** for this repository (`pnpm install`, `pnpm run <script>`). See `package.json` `packageManager` and `engines.pnpm`.

## Folder `README.md`

Before you create, edit, or delete files in a directory, check whether that directory contains a `README.md`. If it does, **read it first** — it defines local conventions, mandatory workflows, or exclusions (for example `.scratch/README.md`, `content/` trees, or feature folders). Do not skip this step even if the task seems small.

## Images

- **Product images** (for the site, under `public/`): keep there. Do **not** delete or move anything in `public/` unless the user explicitly asks.
- **Scratch images** (screenshots, QA comparisons, temporary exports): only under `.tmp/`.
- When the related scratch work is finished, delete those `.tmp/` files. Do not commit scratch images.
- “Not yet referenced in code” does **not** mean an image in `public/` is disposable.
