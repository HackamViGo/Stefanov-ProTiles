---
kind: runbook
id: projects-gallery-media
title: "Projects gallery — copy and media"
status: active
created: 2026-11-12
updated: 2026-11-15
owner: human
related:
  - ../guides/images-and-media.md
  - ../guides/content-guide.md
  - ../decisions/ADR-0004-raster-images-avif-only.md
  - ../plan/projects-three-layer-gallery.md
---

## Projects gallery — copy and media

Use this runbook when you **change project gallery images**, **add a gallery
collection**, or **edit gallery copy** on `/projects`. You do **not** need to
read the React tree for routine editorial work.

**Code map (only when behavior changes):** loader `loadProjectsPage` →
`parseProjectsManifest` + `buildProjectsGalleryViewModel` →
`listProjectGalleryImages`; UI entry `ProjectsPageTemplate` → client
`ProjectsGalleryWorkspace`.

---

## Two data sources

| What                 | Where                                 | Purpose                                                                                                                              |
| -------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Gallery registry** | `content/projects/manifest.json`      | Titles, subtitles, overlay chrome labels, `coverAlt`. Schema: [`manifest.schema.yaml`](../../content/projects/manifest.schema.yaml). |
| **Raster frames**    | `public/media/projects/<slug>/*.avif` | All gallery images for that slug. **Not** listed in JSON.                                                                            |
| **Home teasers**     | `content/projects/projects.json`      | Cards on `/` only. Independent from the immersive gallery until product unifies slugs.                                               |

Manifest rows without at least one `.avif` on disk **do not appear** on
`/projects` (collection is dropped at build time). `generateStaticParams`
enumerates **published** slugs (manifest row **and** non-empty AVIF folder via
`listPublishedProjectGallerySlugs`) so Next knows the path set. HTML for those
routes is still **dynamically rendered** per request because of CSP nonces
([ADR-0005](../decisions/ADR-0005-nonce-csp-dynamic-rendering.md)) — not
edge-cached static HTML.

---

## Add a new gallery collection

1. **Pick a slug** — lowercase kebab-case, first character a letter
   (`^[a-z][a-z0-9-]*$`). Example: `bathroom-lyulin`.
2. **Add a manifest row** in `content/projects/manifest.json`:
   - `id` — unique stable id (e.g. `col-11`).
   - `slug` — must match the media folder name exactly.
   - `title`, `subtitle` — Bulgarian copy for the accordion.
   - `coverAlt` — Bulgarian alt for the cover frame (see below).
3. **Create the media folder:** `public/media/projects/<slug>/`.
4. **Add AVIF files** (see
   [ADR-0004](../decisions/ADR-0004-raster-images-avif-only.md)). Prepare
   masters off-repo, then import.
5. **Optional cover file:** name one file `cover.avif`. If present, it is the
   strip/hero cover and is **excluded** from the masonry grid. If absent, the
   **first file in locale-sorted filename order** is the cover.
6. **Other frames:** any `*.avif` names; sorted by filename for masonry order.
   Non-AVIF files in the folder are ignored.
7. **Verify:** `pnpm dev` → `/projects` and `/projects/<slug>`; `pnpm run check`
   before merge.

Do **not** add a new top-level marketing route for a collection — only
manifest + media. A new **page slug** (eighth universal route) is a different
runbook: [add-marketing-page.md](add-marketing-page.md).

---

## Replace or add images in an existing collection

1. Put new `.avif` files in `public/media/projects/<slug>/` (or replace files in
   place).
2. Keep filenames stable when possible (URLs and static paths depend on names).
3. To change the cover, use `cover.avif` or rename so the desired cover sorts
   first (when no `cover.avif`).
4. Update `coverAlt` (and titles if needed) in `manifest.json` when the subject
   changes.
5. Rebuild or restart dev so `image-size` probing and static params pick up
   changes.

**Alt text:** `coverAlt` from manifest applies to cover. Other frames get
`"<title> — <filename-stem>"` from logic (`buildProjectsGalleryViewModel`);
per-frame alt in JSON is not supported yet.

---

## Remove a collection

1. Remove the row from `manifest.json`.
2. Delete `public/media/projects/<slug>/` when the files should leave the site.
3. `/projects/<slug>` will 404 after rebuild if the slug is no longer published.

---

## Site images outside the gallery

Hero, services, about, home cards, etc. use paths in various `content/**/*.json`
fields (e.g. `photoSrc: "/media/hero-luxury-bathroom-tiles.jpg"`). Files live
under `public/media/` at the path after `/media/`. See
[images-and-media.md](../guides/images-and-media.md).

**Rules:** do not delete `public/` assets without explicit approval; new product
photos should be AVIF per ADR-0004; scratch/QA files only under `.tmp/`.

---

## Empty `/projects` state

When no manifest slug has AVIF on disk, the gallery shows the empty section copy
from `content/site/page-hero.json` → `projects.emptyMessage` (no `PageHero` on
this route).

Example manifest rows without media are intentional placeholders until real AVIF
folders exist.

---

## Verification checklist

| Step       | Command / action                                                                     |
| ---------- | ------------------------------------------------------------------------------------ |
| JSON shape | `pnpm test tests/logic/parseProjectsManifest.test.ts`                                |
| Loader     | `pnpm test tests/logic/loadProjectsPageGallery.test.ts`                              |
| Full gate  | `pnpm run check`                                                                     |
| Manual     | Desktop hover strip, touch two-tap, `/projects/<slug>` back/forward, lightbox Escape |

---

## Implemented vs backlog (gallery product)

**Shipped:** L1 accordion, L2 masonry, L3 lightbox, `/projects/<slug>`,
published-slug path enumeration (`generateStaticParams`), manifest + disk
discovery, motion `layoutId`.

**Not shipped (do not assume in content work):** lightbox slideshow/timer,
fullscreen API, home teaser deep links to manifest slugs, masonry chunking for
30+ images per collection, depth-hint plates (removed). Track in
[product-backlog.md](../plan/product-backlog.md).

Full implementation plan snapshot (local):
`docs/plan/archive/projects-three-layer-gallery.md` (gitignored). Summary:
[projects-three-layer-gallery.md](../plan/projects-three-layer-gallery.md).
