---
kind: runbook
id: exterior-deck-media
title: "Exterior decking animation — media"
status: active
created: 2026-12-15
updated: 2026-12-15
owner: human
---

## Exterior decking animation — media

Use this runbook when you **rebuild the decking animation** of the exterior
service: the bare floor, the pedestals, the tiles and the finished photo.

---

## Where things live

| What     | Where                                     | In git |
| -------- | ----------------------------------------- | ------ |
| Sources  | `.artefacts/animation-services/deck/`     | no     |
| Builder  | `.scratch/mockups/exterior-deck-build.py` | no     |
| Frames   | `public/media/services/exterior-deck/`    | yes    |
| Manifest | `content/services/exterior-deck.json`     | yes    |

The sources and the builder are local and gitignored. A fresh clone has only the
outputs. The builder uses `base-clean.jpg`, `final.jpg`, `support-2.webp` and
`tile-01.webp` to `tile-15.webp`.

---

## Rebuild

Run from the repository root. It needs Python with Pillow and takes about two
minutes.

```bash
python3 .scratch/mockups/exterior-deck-build.py
```

It rewrites every WebP in the output folder and the manifest, so do not edit
them by hand. To change `scrollScreens`, `phoneAutoplaySeconds` or an alt text,
change it in the builder too, or the next rebuild reverts it. The builder also
rewrites the local mockup `.scratch/mockups/exterior-deck.html`.

The layers are in the laying order, which is also the drawing order on the page.
Each layer has its own file, because the page identifies a layer by its `src`.

---

## Debris on the bare floor

`base-clean.jpg` still carries four pieces of building debris. The builder
patches them with nearby concrete and leaves the source file as it is. Keep
these boxes (pixels of the 1056×1872 frame), or a rebuild brings the pebbles
back.

| What                | x   | y   | w   | h   |
| ------------------- | --- | --- | --- | --- |
| white plaster chunk | 267 | 928 | 44  | 46  |
| white plaster chunk | 385 | 914 | 30  | 36  |
| white speck         | 610 | 940 | 22  | 20  |
| orange brick chip   | 206 | 682 | 40  | 34  |

---

## Verification

Look at a 2× crop of each box in `base.webp`: it must read as floor, with grain
and no smooth blob. Then open `/services/exterior` and watch the whole animation.
