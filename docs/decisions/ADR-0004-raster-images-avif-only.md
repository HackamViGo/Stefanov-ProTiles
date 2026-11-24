---
kind: decision
id: ADR-0004
title: "Raster product images — AVIF only in the repository"
status: deprecated
created: 2026-11-11
updated: 2026-11-15
owner: human
related:
  - ../standards/decisions.md
  - ../guides/images-and-media.md
  - ../runbooks/projects-gallery-media.md
  - ../plan/projects-three-layer-gallery.md
---

DEPRECATED - DO NOT USE AS A SOURCE OF TRUTH. Current rules: ARCHITECTURE.md.

## Raster product images — AVIF only in the repository

## Context

Project photos and card/hero imagery lived under `public/media/` as JPEG, PNG,
and a few AVIF files. A controlled A/B on the same 2400 px master showed **AVIF
~10% smaller on disk** than WebP at matched quality, with negligible end-user
load difference once `next/image` and CDN cache apply (see local-only,
gitignored `.artefacts/media-format-ab-logs/RESULTS.md` when present on the
maintainer machine).

The site ships via **GitHub + Vercel**; paths in `content/*.json` stay site-root
(`/media/...`) so a future domain change does not rewrite every asset URL.

Masters are prepared **outside the repo** (`~/Work/AVIF/...`) before selective
import into `public/media/`.

## Decision

1. **New and replaced product photography** (hero, services, projects, about-us
   story photos, gallery cards, and similar) in `public/media/` **must be AVIF**
   (`.avif`).
2. **`content/*.json` `photoSrc` (and equivalent)** for those assets **must**
   point at `.avif` paths once the file is in the repo.
3. **`next/image`** remains the default renderer; no remote image hosts or DB
   for media (unchanged).

### Exclusions (not covered by “AVIF only”)

| Asset kind                 | Format                                                      | Notes                                                                                                                |
| -------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Icons**                  | **SVG** (inline in components or under `public/` as `.svg`) | Preferred for UI icons (e.g. schedule glyph in `AboutUsStandardIcon`).                                               |
| **Legacy tiny UI rasters** | PNG until migrated                                          | Calculator category PNGs and a few about-us PNG icons may remain briefly; migrate to SVG or small AVIF when touched. |
| **Scratch / QA**           | Any                                                         | Only under `.tmp/`, never committed.                                                                                 |

JPEG, PNG, and WebP **must not** be added for new product photos. Existing
non-AVIF files in `public/media/` are retired when replaced, not duplicated
alongside AVIF.

### Encode policy (off-repo batch)

- Long edge cap **2400 px** for hero-class masters; **~1200 px** for
  gallery/card imports when batching (see rollout plan).
- Encoder defaults from the approved sample: Lanczos resize, AVIF quality
  **~55** (ImageMagick `convert` on the maintainer machine); revisit only with a
  new benchmark note.

## Consequences

- Smaller git/deploy payloads and one raster format to reason about for
  photography.
- Authors convert in `~/Work/AVIF/` (mirroring `~/Work/Плочки/`) before copying
  into `public/media/`.
- `docs/guides/images-and-media.md` should describe AVIF-only for photos and SVG
  for icons.
- Migrating legacy JPEG/PNG/WebP in `public/media/` and test paths
  (`public/media/temp/`) happens in follow-up import tasks, not in this ADR
  alone.
