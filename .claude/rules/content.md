---
paths:
  - "content/**"
---

# content/ (Data: JSON, plus one YAML whitelist)

Start at: `content/site/` for text on every page, `content/<slug>/` for one
page. To see who reads a file: `rg "<file>.json" src/logic`.

- Copy, numbers, URLs and media paths live here, never in `.tsx` or
  `src/logic` literals. No loose `*.json` at the `content/` root.
- Parsers throw on a missing or empty required field: keep the key shape.
- Registry: `project.config.json` → `data`. Cross-page reads must be listed in
  `cross-page-whitelist.yaml`.
- `/projects` gallery: `projects/manifest.json` (media in
  `public/media/projects/<slug>/*.avif`, `docs/runbooks/projects-gallery-media.md`).
  `projects/projects.json` is the Home cover slides.

## Owner rules for copy

- **Voice (every page):** casual but professional; it closes the distance
  without being chummy. Never cold, stiff or brochure-like, never
  over-friendly. One voice across all copy, held as strictly as the capital
  "Вие / Вашият". This rule wins over a single wording the owner picks: when
  his wording breaks it, say so and offer a fix.
- **Formal „Вие“ everywhere, buttons included:** „Вижте“, „Изчислете“,
  „Заявете“, „Свържете се“; never „Виж“, „Изчисли“, „Заяви“. „Вие / Вашият“
  start with a capital.
- **Show, do not boast:** never say we are the best or stress a strength in
  every sentence (Germany, quality, precision). Name a fact once, in passing.
  Do not repeat the same word or number across neighbouring texts.
- **Keep the line clear, neither above nor below the client:** we owe nothing
  and expect nothing; we give as much as we get. Never claim what is not so,
  and never justify ourselves: no warnings or explanations around buttons or
  page by page. The price caveat lives once, where the calculator shows the
  final sum.

Check with: `pnpm dev` (loader errors), then the commit hook.
