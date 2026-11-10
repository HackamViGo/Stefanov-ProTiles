/**
 * @file verifies App Router dirs match eight slugs + api (ADR-0003).
 */

import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Main public routes — same set as `content/` top-level page slugs. */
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

function fail(message: string): never {
  throw new Error(`check-app-routes: ${message}`);
}

/**
 * Enforces eight slug dirs + api, home at app/home/page.tsx, no root or design routes.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 */
export function assertAppRouteLayout(repoRoot: string = process.cwd()): void {
  const appRoot = join(repoRoot, "src", "app");
  if (!existsSync(join(appRoot, "home", "page.tsx"))) {
    fail("missing src/app/home/page.tsx (public /)");
  }
  if (existsSync(join(appRoot, "page.tsx"))) {
    fail("forbid src/app/page.tsx — use src/app/home/page.tsx");
  }
  if (existsSync(join(appRoot, "design", "page.tsx"))) {
    fail("forbid src/app/design/page.tsx");
  }

  const routeDirs = readdirSync(appRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  const allowed = new Set<string>([...PAGE_SLUGS, "api"]);
  for (const dir of routeDirs) {
    if (!allowed.has(dir)) {
      fail(`unexpected app/${dir}/`);
    }
  }
  for (const slug of PAGE_SLUGS) {
    if (!existsSync(join(appRoot, slug, "page.tsx"))) {
      fail(`missing src/app/${slug}/page.tsx`);
    }
  }
}

function main(): void {
  try {
    assertAppRouteLayout();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
  process.stderr.write("check-app-routes: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
