/**
 * @file verifies App Router dirs match eight slugs + api (ADR-0003).
 */

import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Main public routes — same set as `content/` top-level page slugs. */
const PAGE_SLUGS = [
  "home",
  "services",
  "projects",
  "price-list",
  "calculator",
  "about-us",
  "contacts",
  "privacy-policy",
] as const;

const APP_ROOT = join("src", "app");

function fail(message: string): never {
  console.error(`check-app-routes: ${message}`);
  process.exit(1);
}

/**
 * Enforces eight slug dirs + api, home at app/home/page.tsx, no root or design routes.
 */
export function assertAppRouteLayout(): void {
  if (!existsSync(join(APP_ROOT, "home", "page.tsx"))) {
    fail("missing src/app/home/page.tsx (public /)");
  }
  if (existsSync(join(APP_ROOT, "page.tsx"))) {
    fail("forbid src/app/page.tsx — use src/app/home/page.tsx");
  }
  if (existsSync(join(APP_ROOT, "design", "page.tsx"))) {
    fail("forbid src/app/design/page.tsx");
  }

  const routeDirs = readdirSync(APP_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  const allowed = new Set<string>([...PAGE_SLUGS, "api"]);
  for (const dir of routeDirs) {
    if (!allowed.has(dir)) {
      fail(`unexpected app/${dir}/`);
    }
  }
  for (const slug of PAGE_SLUGS) {
    if (!existsSync(join(APP_ROOT, slug, "page.tsx"))) {
      fail(`missing src/app/${slug}/page.tsx`);
    }
  }
}

function main(): void {
  assertAppRouteLayout();
  process.stderr.write("check-app-routes: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
