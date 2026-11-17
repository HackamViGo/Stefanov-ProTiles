/**
 * @file canonical marketing page slugs shared by layout gate scripts.
 */

/** Main public routes — same set as `content/` top-level page slugs (excluding `site`). */
export const PAGE_SLUGS = [
  "home",
  "services",
  "projects",
  "price-list",
  "calculator",
  "about-us",
  "contacts",
  "privacy-policy",
] as const;

/** Union of marketing route folder names under `src/app/` and `content/`. */
export type PageSlug = (typeof PAGE_SLUGS)[number];

/** Slug directories allowed under `src/contracts/` (includes shared `site/`). */
export const CONTRACTS_SLUG_DIRS = ["site", ...PAGE_SLUGS] as const;

/** Non-slug root folders allowed under `src/contracts/` (multi-route helpers). */
export const CONTRACTS_EXTRA_ROOT_DIRS = ["shared"] as const;
