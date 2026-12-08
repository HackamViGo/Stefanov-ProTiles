# ui/

<!-- brief -->

- **Purpose:** UI column — Atomic Design components, client hooks, and all site
  CSS. No imports from `src/logic`; types come from `src/contracts`.
- **Key files:** `components/` (atoms → templates), `hooks/` (client behavior by
  slug/`site`/`shared`), `CSS/` (sole CSS root: `globals.css`, `tokens/`,
  `site/`).
- **Tests:** `pnpm exec vitest run tests/ui tests/hooks`, `pnpm run lint:style`,
  `pnpm run test:e2e` (needs `pnpm run build`; CI via `check:ci`).

<!-- /brief -->
