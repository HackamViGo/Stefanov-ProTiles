# molecules/

- **Purpose:** 2 to 4 atoms with one small job. Imports atoms only.
- **Key files:** loose files here are shared (`BrandLockup.tsx`,
  `ThemeMenu.tsx`, `SectionHeading.tsx`, `BeforeAfterSlide.tsx`); route-owned
  ones sit in `about-us/`, `projects/`, `services/`.
- **Trap:** a molecule imports atoms only (dependency-cruiser
  `molecule-imports-atoms-only`).
- **Incident:** bathroom before/after → `ServiceStoryVisual` figure box +
  `BeforeAfterSlide` (slots) + `useBeforeAfterSlider`; data via `storyCompare`
  JSON (kb:94061626-4542-4a84-b7c8-ece9aedf3e0b)
- **Trap:** ESLint size caps: see
  `eslint.config.mjs`.
  Copy comes from props, never literals.
- **Tests:** `pnpm run lint:cruise`, `pnpm run lint:eslint`,
  `pnpm exec vitest run tests/ui`.
