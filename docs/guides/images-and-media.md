---
kind: standard
id: images-and-media
title: "Images and media"
status: active
created: 2026-11-07
updated: 2026-11-15
owner: human
applies_to: ["public/**", "content/**"]
related:
  - agent-reference-ui-architecture.md
  - content-guide.md
  - ../decisions/ADR-0004-raster-images-avif-only.md
  - ../runbooks/projects-gallery-media.md
  - ../plan/projects-three-layer-gallery.md
  - ../plan/product-backlog.md
  - ../runbooks/troubleshooting.md
---

## Images and media

## Where files live

Static assets for the public site are under **`public/media/`** (see
`project.config.json` → `ui.media`).

Scratch or QA images belong only under **`.tmp/`** — do not commit them (see
[AGENTS.md](../../AGENTS.md)).

## Referencing images in content

JSON fields such as `photoSrc` use **site-root paths**:

```json
"photoSrc": "/media/hero-luxury-bathroom-tiles.avif"
```

The file on disk is `public/media/hero-luxury-bathroom-tiles.avif`.

**Keep paths local.** The UI uses `next/image` in components like `Hero`,
`ServiceCard`, and `ProcessSection`. [`next.config.ts`](../../next.config.ts)
does **not** define `images.remotePatterns`, so remote URLs will fail at
build/runtime until configuration is added deliberately.

## Formats in use today

**Product photos** (hero, cards, gallery, story imagery): **AVIF only** in
`public/media/` — see
[ADR-0004](../decisions/ADR-0004-raster-images-avif-only.md). Masters are
prepared under `~/Work/AVIF/` before import.

**Icons:** **SVG** (inline or `.svg` in `public/`). Small legacy PNG UI assets
(e.g. calculator category icons) remain until migrated; they are not product
photography.

Older JPEG/PNG/WebP files may still exist until replaced; do not add new
non-AVIF product photos.

## Project gallery folders (`/projects`)

**Runbook (start here):**
[projects-gallery-media.md](../runbooks/projects-gallery-media.md).

Registered collections:

1. **Copy** —
   [`content/projects/manifest.json`](../../content/projects/manifest.json)
   (schema:
   [`manifest.schema.yaml`](../../content/projects/manifest.schema.yaml)): slug,
   titles, overlay labels, `coverAlt`.
2. **Frames** — `public/media/projects/<slug>/*.avif`, discovered at build time
   (no per-file JSON).

Optional **`cover.avif`** is the strip cover and is omitted from the masonry
grid; otherwise the first sorted filename is the cover. Only **`.avif`** files
count ([ADR-0004](../decisions/ADR-0004-raster-images-avif-only.md)).

A manifest row without AVIF on disk does not render on `/projects`.
**`/projects/<slug>`** is listed at build time via `generateStaticParams` when
the folder has at least one AVIF; HTML remains dynamically rendered per
[ADR-0005](../decisions/ADR-0005-nonce-csp-dynamic-rendering.md).

Home teaser cards remain in
[`content/projects/projects.json`](../../content/projects/projects.json) until
product links them to manifest slugs (backlog).

## Naming

There is no automated rename gate. Existing files mix:

- Descriptive kebab names: `service-bathroom-renovation.avif`,
  `hero-luxury-bathroom-tiles.jpg` (legacy)
- Legacy or import names: `Interior.avif`, UUID-style names

**Recommendation for new product photos:** lowercase kebab-case + meaningful
slug + **`.avif`**, e.g. `service-waterproofing-detail.avif`. Do not add new
`.jpg` / `.png` / `.webp` product photos.

After adding a file, update the matching `photoSrc` (or equivalent) in
`content/*.json` and verify in `pnpm dev`.

## Alt text

`photoAlt` (and similar) strings live in JSON beside `photoSrc`. Write them in
Bulgarian for this site ([product-backlog.md](../plan/product-backlog.md) —
Bulgarian only (decided)).

## Do not delete casually

Files under `public/` are product assets. Do not delete or move them unless
explicitly requested, even if a path is temporarily unused in JSON.
