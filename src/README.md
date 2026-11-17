# src/

<!-- brief -->

- **Purpose:** Application source root — App Router pages, Logic loaders, shared
  contracts, and UI (components, hooks, CSS).
- **Key files:** `app/` (routes + layout), `logic/` (loaders/parsers),
  `contracts/` (view models), `ui/` (components, hooks, CSS), `proxy.ts` (CSP
  nonce).
- **Tests:** `pnpm run check` (includes `check:light` then build). Layer gates:
  `check:app-routes`, `check:logic-layout`, `check:contracts-layout`.

<!-- /brief -->
