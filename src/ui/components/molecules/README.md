# molecules/

- **Purpose:** 2 to 4 atoms with one small job. Imports atoms only.
- **Key files:** loose files here are shared (`BrandLockup.tsx`, `ThemeMenu.tsx`, `SectionHeading.tsx`); route-owned ones sit in `about-us/`, `calculator/`, `projects/`, `services/`.
- **Trap:** a molecule must not import from another molecule subfolder (dependency-cruiser `molecules-no-cross-folder`).
- **Trap:** ESLint caps: 100 lines per file (200 under `calculator/`), complexity 10. Copy comes from props, never literals.
- **Tests:** `pnpm run cruise`, `pnpm run lint:eslint`, `pnpm exec vitest run tests/ui`.
