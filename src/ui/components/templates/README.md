# Page templates

<!-- brief -->

- **Purpose:** page layouts that arrange organisms. No state, no real copy, no `src/logic` imports; types come from `src/contracts`.
- **Key files:** `<slug>/XPageTemplate.tsx` (one folder per page slug), `site/` for sitewide shell templates.
- **Trap:** choose the folder by which routes render the template (one URL → `<slug>/`, every route → `site/`), not by where its JSON lives.
- **Trap:** ESLint cap is 80 lines per file. Each `app/**/page.tsx` renders exactly one template.
- **Tests:** `pnpm run check:template-routes`, `pnpm exec vitest run tests/ui`.

<!-- /brief -->

Canonical layout rules: **[ADR-0003](../../../docs/decisions/ADR-0003-src-layer-architecture.md)**. Migration file map and phases: `docs/plan/archive/src-layer-layout-refactor.md` (local snapshot, gitignored).

## Placement test

Same rule as logic, contracts, and organisms — see section **Folder semantics (`site/` vs `shared/` vs slug trees)** in `docs/plan/archive/src-layer-layout-refactor.md` (local snapshot, gitignored):

1. **One URL** → **`<slug>/…`** (e.g. `templates/home/HomePageTemplate.tsx` for `/`).
2. **Every** public route → **`templates/site/`** (e.g. `SiteShellTemplate` in root `layout.tsx`).
3. **Anything else** → not in `templates/` (shared UI belongs under `organisms/shared/`).

Do not choose `site/` because copy lives under `content/site/` — apply the test on **which routes render the template**.

## Eight page slugs

Top-level public pages (mirror `app/<slug>/page.tsx` and `content/<slug>/`):

`home`, `services`, `projects`, `price-list`, `calculator`, `about-us`, `contacts`, `privacy-policy`.

Target: one template folder per slug, plus **`templates/site/`** for sitewide shell templates. `app/api/` has no page template.

## Home slug and public URL `/`

Per **Home slug and public URL `/`** in `docs/plan/archive/src-layer-layout-refactor.md` (local snapshot, gitignored):

- Implement the homepage as **`app/home/page.tsx`**, not `app/page.tsx`.
- **`next.config.ts`:** rewrite `/` → `/home` (internal); permanently redirect `/home` → `/` so the address bar stays on `/`.
- Template target: **`ui/components/templates/home/HomePageTemplate.tsx`**.

## Location

Templates live under **`src/ui/components/templates/<slug>/`** (e.g. `ui/components/templates/home/`) with the same slug folders as `app/`. Sitewide shell: **`templates/site/`**.

## Layer rules

- Templates compose atoms, molecules, and organisms only — **no** imports from `src/logic`.
- Types come from **`src/contracts/**`\*\*.
- Each `app/**/page.tsx` (non-`api`) loads data via logic and passes props into exactly one page template for that route.
