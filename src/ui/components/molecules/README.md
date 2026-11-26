# molecules/

- **Purpose:** 2 to 4 atoms with one small job. Imports atoms only.
- **Key files:** loose files here are shared (`BrandLockup.tsx`,
  `ThemeMenu.tsx`, `SectionHeading.tsx`, `BeforeAfterSlide.tsx`); route-owned
  ones sit in `about-us/`, `calculator/`, `projects/`, `services/`.
- **Trap:** a molecule must not import from another molecule subfolder
  (dependency-cruiser `molecules-no-cross-folder`).
- **Incident:** bathroom before/after → `ServiceStoryVisual` figure box +
  `BeforeAfterSlide` (slots) + `useBeforeAfterSlider`; data via `storyCompare`
  JSON (kb:94061626-4542-4a84-b7c8-ece9aedf3e0b)
- **Trap:** ESLint size caps: see
  [eslint-size-limits.md](../../../../docs/standards/eslint-size-limits.md).
  Copy comes from props, never literals.
- **Incident:** jscpd ChoiceCards ↔ QuantityCards nudge map →
  `toGroupNudgeContext` / `mapNudgedGroupOptions`
  (kb:5e9f0b2f-9cba-40f2-8347-e1e1e05a1767)
- **Tests:** `pnpm run cruise`, `pnpm run lint:eslint`,
  `pnpm exec vitest run tests/ui`.
