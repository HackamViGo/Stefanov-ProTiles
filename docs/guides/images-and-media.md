---
kind: standard
id: images-and-media
title: "Images and media"
status: draft
created: 2026-11-07
updated: 2026-11-07
owner: human
applies_to: ["public/**", "content/**"]
related:
  - content-guide.md
  - ../plan/product-backlog.md
  - ../runbooks/troubleshooting.md
---

# Images and media

## Where files live

Static assets for the public site are under **`public/media/`** (see `project.config.json` → `ui.media`).

Scratch or QA images belong only under **`.tmp/`** — do not commit them (see [AGENTS.md](../AGENTS.md)).

## Referencing images in content

JSON fields such as `photoSrc` use **site-root paths**:

```json
"photoSrc": "/media/hero-luxury-bathroom-tiles.jpg"
```

The file on disk is `public/media/hero-luxury-bathroom-tiles.jpg`.

**Keep paths local.** The UI uses `next/image` in components like `Hero`, `ServiceCard`, and `ProcessSection`. [`next.config.ts`](../next.config.ts) does **not** define `images.remotePatterns`, so remote URLs will fail at build/runtime until configuration is added deliberately.

## Formats in use today

The current `public/media/` set includes **JPEG** (`.jpg`, `.jpeg`), and **AVIF** (`.avif`). The repository does **not** enforce a single format or maximum dimensions in code — choose web-friendly compression and reasonable dimensions for hero and card layouts.

## Naming

There is no automated rename gate. Existing files mix:

- Descriptive kebab names: `service-bathroom-renovation.jpg`, `hero-luxury-bathroom-tiles.jpg`
- Legacy or import names: `Interior.avif`, UUID-style `1fbd3525-15a6-4c38-8ec9-fb929175ff00.jpeg`

**Recommendation for new assets:** lowercase kebab-case + meaningful slug + correct extension, e.g. `service-waterproofing-detail.jpg`.

After adding a file, update the matching `photoSrc` (or equivalent) in `content/*.json` and verify in `pnpm dev`.

## Alt text

`photoAlt` (and similar) strings live in JSON beside `photoSrc`. Write them in Bulgarian for this site ([product-backlog.md](../plan/product-backlog.md) — Bulgarian only (decided)).

## Do not delete casually

Files under `public/` are product assets. Do not delete or move them unless explicitly requested, even if a path is temporarily unused in JSON.
