---
kind: runbook
id: projects-three-layer-gallery
title: "Projects — three-layer gallery (implementation record)"
status: deprecated
created: 2026-11-11
updated: 2026-11-12
owner: human
related:
  - ../runbooks/projects-gallery-media.md
  - ../guides/images-and-media.md
  - ../guides/content-guide.md
  - ../decisions/ADR-0004-raster-images-avif-only.md
  - ../plan/product-backlog.md
  - ../standards/eslint-size-limits.md
---

## Projects — three-layer gallery (implementation record)

**Status:** Greenfield **implementation is complete** in `src/` (Phases 1–5, CI
gate). Routine copy and media work:
**[projects-gallery-media.md](../runbooks/projects-gallery-media.md)**.

**Full plan snapshot (local only):**
`docs/plan/archive/projects-three-layer-gallery.md` (gitignored).

---

## Done (code)

- Contracts, state math, manifest parser, AVIF discovery, view model, hooks
  (accordion, route, lightbox, preload).
- L1/L2/L3 UI, `src/ui/CSS/projects/gallery.css`, `ProjectsGalleryWorkspace`, no
  `PageHero` on `/projects`.
- `app/projects/[slug]/page.tsx` with `generateStaticParams` from published
  slugs.
- `pnpm run check` passes with gallery tests registered.

---

## Not done (editorial / human / backlog)

| Item                       | Notes                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------- |
| **Live collections**       | Manifest has example rows; add real `public/media/projects/<slug>/*.avif` for visible gallery. |
| **Editorial count**        | Phase 0: pick final collection count and frames per project (product decision).                |
| **Browser QA**             | Desktop hover, touch two-tap, back/forward, reduced-motion, a11y on L3 — human sign-off.       |
| **Home → gallery links**   | Teasers in `projects.json` still not wired to `/projects/<slug>`.                              |
| **Slideshow + fullscreen** | Deferred from MVP.                                                                             |
| **Masonry chunking**       | When any collection exceeds ~30 images.                                                        |
| **Home teaser polish**     | Hover video, unified slug model with manifest.                                                 |

Add backlog items to [product-backlog.md](product-backlog.md) when prioritised.

---

## Agent pointer

Do **not** re-open this plan for image or manifest edits. Follow
[projects-gallery-media.md](../runbooks/projects-gallery-media.md) and
[`manifest.schema.yaml`](../../content/projects/manifest.schema.yaml).
