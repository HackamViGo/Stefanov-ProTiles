---
kind: runbook
id: add-page
title: "Add a page"
status: active
created: 2026-12-17
updated: 2026-12-17
owner: human
---

## Add a page

Replaces `docs/runbooks/add-page-slug.md` (removed). Check each step against the
repo before you rely on it: the route registry and the page list are the source.

## Steps

1. Register the route in `project.config.json` under `ui.routes`, for example
   `"/za-nas": "src/app/za-nas/page.tsx"` (line 20 shows the pattern).
2. Create the route file at the path it names, under `src/app/<slug>/page.tsx`.
3. Add the page content as JSON. The content path follows the pattern
   `content/<slug>/<slug>.json` (the old runbook said `content/<slug>/`, which is
   wrong). Check the nearest existing page for the exact shape.
4. Add the path to `src/contracts/site/siteRoutes.ts`, a key and a description to
   `content/site/site-meta.json`, a builder call in `generateMetadata`, and the
   sitemap list (see `docs/guides/seo-and-analytics.md`).
5. Add the page's rules: `docs/pages/<slug>/rules.md`. Give each rule an ID and
   cite it in tests as `// spec: <ID>`.
6. Run `pnpm exec vitest run <test file>` for the new tests, then `pnpm run check:stop`.

## Gates that check this

- `lint:spec-ids` (`scripts/checks/spec-ids.ts`): every rule ID is cited by a test.
- `lint:content-schema`: the content JSON matches its schema.
- Route registry and `src/app` must agree.
