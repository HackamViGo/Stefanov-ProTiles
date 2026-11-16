---
kind: runbook
id: owner-action-hygiene-001-delete-service-jpgs
title: "Owner action: delete orphan legacy service JPGs (HYGIENE-001)"
status: active
created: 2026-11-14
updated: 2026-11-14
owner: human
---

## Owner action: remove five orphan `public/media/service-*.jpg` files

`content/services/services.json` points at `/media/services/*.avif`. These five
tracked JPGs have **no** references in `content/`, `src/`, or runtime paths
(only naming examples in `docs/guides/images-and-media.md`).

**Do not run until you explicitly approve deletion** (AGENTS.md: no `public/`
deletes without owner request).

## Files to remove (exact paths)

1. `public/media/service-bathroom-renovation.jpg`
2. `public/media/service-ceramic-tiles.jpg`
3. `public/media/service-large-format-porcelain.jpg`
4. `public/media/service-terrace-exterior.jpg`
5. `public/media/service-waterproofing-systems.jpg`

## Commands (after approval)

From repo root:

```bash
git rm \
  public/media/service-bathroom-renovation.jpg \
  public/media/service-ceramic-tiles.jpg \
  public/media/service-large-format-porcelain.jpg \
  public/media/service-terrace-exterior.jpg \
  public/media/service-waterproofing-systems.jpg
```

## Verify (when safe)

If `next dev` or another process is using `.next`, wait until it is stopped
before running a full build (`pnpm run build` removes `.next`).

```bash
pnpm run build
pnpm run audit:localize
```

Recommend **one dedicated commit** by the owner (e.g.
`chore(media): drop orphan service JPGs after AVIF migration`).
