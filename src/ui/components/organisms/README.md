# organisms/

- **Purpose:** whole self-contained blocks (may hold state). Imports atoms and
  molecules.
- **Key files:** `<slug>/` per route, `site/SiteHeader.tsx` and
  `site/SiteFooter.tsx` (every route), `shared/PageHero.tsx` and
  `shared/ProseSection.tsx` (two or more routes).
- **Trap:** pick the folder by which routes render the block, not by where its
  JSON lives.
- **Trap:** never name a component like a page (`…PageBody`); client behavior
  goes in `src/ui/hooks`.
- **Trap:** ESLint caps: 160 lines per file (130 under `calculator/`),
  complexity 10.
- **Incident:** jscpd ProjectGallery ↔ ServiceCardsGrid map → reuse
  `ServiceCardsGrid` (kb:b9610d12-6b5d-4de7-9773-4c32027de13d)
- **Tests:** `pnpm run cruise`, `pnpm run lint:eslint`,
  `pnpm exec vitest run tests/ui`.
