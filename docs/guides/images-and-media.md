---
kind: standard
id: images-and-media
title: "Images and media"
status: active
created: 2026-11-07
updated: 2026-11-26
owner: human
applies_to: ["public/**", "content/**"]
related:
  - ../runbooks/projects-gallery-media.md
  - ../runbooks/troubleshooting.md
  - content-guide.md
  - ../standards/naming.md
  - agent-reference-ui-architecture.md
---

## Images and media

## Where files live

Static assets for the public site are under **`public/media/`** (see
`project.config.json` → `ui.media`).

Scratch or QA images belong only under **`.tmp/`** — do not commit them. Details:
[ARCHITECTURE.md](../../ARCHITECTURE.md) (scratch images).

## Referencing images in content

JSON fields such as `photoSrc` use **site-root paths**:

```json
"photoSrc": "/media/hero-luxury-bathroom-tiles.avif"
```

The file on disk is under `public/media/` at the path after `/media/`. New
product photos use **`.avif`**.

**Keep paths local.** The UI uses `next/image` in components like `Hero`,
`ServiceCard`, and `ProcessSection`. [`next.config.ts`](../../next.config.ts)
does **not** define `images.remotePatterns`, so remote URLs will fail at
build/runtime until configuration is added deliberately.

## Formats in use today

**Product photos** (hero, cards, gallery, story imagery): **AVIF only** in
`public/media/` — see AVIF-only product rasters (this guide). Masters are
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
count (AVIF policy in this guide).

A manifest row without AVIF on disk does not render on `/projects`.
**`/projects/<slug>`** is listed at build time via `generateStaticParams` when
the folder has at least one AVIF; HTML remains dynamically rendered per
[ARCHITECTURE.md](../../ARCHITECTURE.md) (Rendering and CSP).

Home teaser cards remain in
[`content/projects/projects.json`](../../content/projects/projects.json) until
product links them to manifest slugs (backlog).

## Naming (kebab-case — required)

**Every** file and folder under `public/media/` must use **lowercase
kebab-case**:

- Allowed in each path segment (folder or file stem): `a-z`, `0-9`, and `-`
  only.
- No PascalCase, spaces, underscores, Cyrillic, UUID dumps, or camera dump
  names (`IMG_1234`, `20250925_131717`).
- Prefer a short meaningful slug + **`.avif`** for new product photos, e.g.
  `service-waterproofing-detail.avif`, `exterior/decking.avif`.
- Do not add new `.jpg` / `.png` / `.webp` product photos.

Examples:

| Bad                        | Good                          |
| -------------------------- | ----------------------------- |
| `Interior.avif`            | `interior.avif`               |
| `services/Exterior/`       | `services/exterior/`          |
| `Декинг.avif`              | `decking.avif`                |
| `20250925_131717.avif`     | `exterior-terrace-stone.avif` |
| `1fbd3525-….jpeg` (opaque) | `project-detail-edge.jpeg`    |

After adding or renaming a file, update every matching `photoSrc` (or
equivalent) in `content/*.json` (and tests if they assert the path). Verify in
`pnpm dev`.

### Agent rules (mandatory)

1. **Before use:** if a media path (file or folder under `public/media/`) is
   not kebab-case, **rename it to kebab-case first**, then wire JSON/code to the
   new path. Do **not** commit or ship a non-kebab media path.
2. **Owner drops a non-kebab image:** the agent **must rename** it to kebab-case
   before using it. **Do not ask** for permission to rename for kebab-case
   compliance.
3. **Notify after (mandatory):** after the rename, tell the owner in the reply
   what was renamed (`old` → `new`). Skipping that notice is not allowed.
4. Scratch under `.tmp/` may keep any local name; only `public/media/` (and
   site-facing `/media/…` refs) must be kebab-case.

This kebab rename for compliance overrides the “do not move casually” rule
below — path fixes required by this section are allowed without a separate ask.

## Alt text

`photoAlt` (and similar) strings live in JSON beside `photoSrc`. Write them in
Bulgarian for this site (see [content-guide.md](content-guide.md)).

## Do not delete casually

Files under `public/` are product assets. Do not delete them unless explicitly
requested, even if a path is temporarily unused in JSON. Renames required by
**Naming (kebab-case)** above are allowed (and required) without a separate ask;
still notify the owner after each rename.
