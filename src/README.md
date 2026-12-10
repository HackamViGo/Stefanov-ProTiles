# src/

<!-- brief -->

- **Purpose:** Application source root — App Router pages, Logic loaders, shared
  contracts, and UI (components, hooks, CSS).
- **Key files:** `app/` (routes + layout), `logic/` (loaders/parsers),
  `contracts/` (view models), `ui/` (components, hooks, CSS), `proxy.ts` (CSP
  nonce).
- **Tests:** `pnpm run check:commit` (Husky pre-commit), `pnpm run check:push`
  (pre-push), `pnpm run check:ci` (CI). Import boundaries:
  `pnpm run lint:cruise`.

<!-- /brief -->
