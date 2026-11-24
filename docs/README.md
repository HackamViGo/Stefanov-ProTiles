# Documentation index

| Folder                   | Purpose                                                |
| ------------------------ | ------------------------------------------------------ |
| [guides/](guides/)       | Copy, media, and SEO for editors.                      |
| [plan/](plan/)           | Checklists, refactor notes, calculator execution plan. |
| [reference/](reference/) | Stable technical references (no procedures).           |
| [runbooks/](runbooks/)   | Setup, deploy, troubleshoot, add routes.               |
| [schemas/](schemas/)     | YAML schemas for doc frontmatter and TSDoc tags.       |
| [standards/](standards/) | Engineering rules (naming, tests, contributing).       |
| [templates/](templates/) | Frontmatter templates for new docs.                    |

`docs/superpowers/plans/` is **absent** in this repository (no dated one-off
plan tree under docs).

**Reports:** repo-root `reports/` holds remediation / gate notes. Axis audit
write-ups live under `docs/plan/axis-prompts/*/reports/` (per-axis folders).

## guides/

- [content-guide.md](guides/content-guide.md) — Edit Bulgarian copy in
  `content/*.json` only.
- [images-and-media.md](guides/images-and-media.md) — Paths under
  `public/media/` and JSON URLs.
- [seo-and-analytics.md](guides/seo-and-analytics.md) — SEO metadata and
  analytics hooks.
- [agent-reference-ui-architecture.md](guides/agent-reference-ui-architecture.md)
  — UX, cache, and stack. Layers, folders, and tokens are linked, not repeated.

## plan/

- [product-backlog.md](plan/product-backlog.md) — Open product, SEO, inquiry,
  and process items.
- `plan/archive/src-layer-layout-refactor.md` — **local snapshot (gitignored)**;
  Phases 0–7 complete (see ADR-0003).
- `plan/archive/checklist.md` — **local snapshot**; superseded by
  product-backlog (do not treat as open Phase D/E).
- `plan/archive/calculator-completion.md` — **local snapshot**; calculator
  execution complete (2026-11-10).
- [calculator-shared-stack-optimization-plan.md](plan/calculator-shared-stack-optimization-plan.md)
  — Deprecated optimization spec
  ([ADR-0001](decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md)
  is policy).
- [calculator-shared-stack-optimization-checklist.md](plan/calculator-shared-stack-optimization-checklist.md)
  — Historical checklist; remaining product/process work is in
  [product-backlog.md](plan/product-backlog.md) and ADR-0001.
- `plan/archive/content-folder-layout-refactor.md` — **local snapshot**; layout
  enforced via ADR-0002 + `check-content-layout`.
- [projects-three-layer-gallery.md](plan/projects-three-layer-gallery.md) —
  deprecated; implementation record; editorial runbook is
  `runbooks/projects-gallery-media.md`.
- Completed plan snapshots: `plan/archive/` (gitignored, local only), including
  the full gallery plan.

## decisions/

- [ADR-0001-calculator-shared-stack-and-folder-size-limits.md](decisions/ADR-0001-calculator-shared-stack-and-folder-size-limits.md)
  — Calculator shared stack and ESLint folder caps.
- [ADR-0002-content-layer-folder-layout.md](decisions/ADR-0002-content-layer-folder-layout.md)
  — Content JSON folder layout (`site`, features, routes).
- [ADR-0003-src-layer-architecture.md](decisions/ADR-0003-src-layer-architecture.md)
  — `src/` slugs, site, shared.
- [ADR-0004-raster-images-avif-only.md](decisions/ADR-0004-raster-images-avif-only.md)
  — AVIF-only product rasters.
- [ADR-0005-nonce-csp-dynamic-rendering.md](decisions/ADR-0005-nonce-csp-dynamic-rendering.md)
  — Per-request CSP nonces; dynamic HTML.
- [ADR-0006-knowledge-memory-protocol.md](decisions/ADR-0006-knowledge-memory-protocol.md)
  — Knowledge-memory protocol and README traps.

## reference/

- [calculator-contact-channels.md](reference/calculator-contact-channels.md) —
  WA/Viber/`tel` URLs for final screen (Q9).

## runbooks/

- [setup.md](runbooks/setup.md) — Node, pnpm, env vars, local dev.
- [deployment.md](runbooks/deployment.md) — Build artifact and hosting notes.
- [troubleshooting.md](runbooks/troubleshooting.md) — Common local and CI
  failures.
- [add-marketing-page.md](runbooks/add-marketing-page.md) — New route + JSON +
  loader checklist.
- [projects-gallery-media.md](runbooks/projects-gallery-media.md) — `/projects`
  manifest + AVIF folders (no code reading).
- [knowledge-memory-backup.md](runbooks/knowledge-memory-backup.md) — Biweekly
  zip of `.cursor/` (memory db, rules, hooks).

## schemas/

- [document.schema.yaml](schemas/document.schema.yaml) — Required frontmatter on
  repo `.md` files.
- [decision.schema.yaml](schemas/decision.schema.yaml) — ADR frontmatter shape.
- [runbook.schema.yaml](schemas/runbook.schema.yaml) — Runbook frontmatter
  shape.
- [tsdoc-tags.yaml](schemas/tsdoc-tags.yaml) — Allowed TSDoc tags in
  `check-tsdoc`.

## standards/

- [calculator-conformance.md](standards/calculator-conformance.md) —
  Observable acceptance checklist for calculator branches.
- [contributing.md](standards/contributing.md) — Branches, commits,
  `pnpm run check`.
- [decisions.md](standards/decisions.md) — How ADRs are written and stored.
- [eslint-size-limits.md](standards/eslint-size-limits.md) — File/function line
  caps (global + calculator).
- [error-handling.md](standards/error-handling.md) — Errors across loaders and
  API.
- [naming.md](standards/naming.md) — Files, folders, and doc IDs.
- [runbooks.md](standards/runbooks.md) — When to add a runbook vs a guide.
- [secrets.md](standards/secrets.md) — Env vars and what must not ship in git.
- [tech-stack.md](standards/tech-stack.md) — Framework and tooling versions.
- [testing.md](standards/testing.md) — Vitest, audits, and what to run when.
- [tsdoc.md](standards/tsdoc.md) — `@file` and tag rules for TypeScript.
- [typescript.md](standards/typescript.md) — TypeScript strictness policy.

## templates/

- [decision.md](templates/decision.md) — Blank ADR.
- [runbook.md](templates/runbook.md) — Blank runbook.
