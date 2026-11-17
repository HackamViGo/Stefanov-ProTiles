/**
 * @file verifies App Router dirs match eight slugs + api (ADR-0003).
 */

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { PAGE_SLUGS } from "./architecture/pageSlugs";
import { invokeIfCli, runCheckMain } from "./cli/runCheckCli";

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
  runCheckMain("check-app-routes: OK\n", () => {
    assertAppRouteLayout();
  });
}

invokeIfCli(import.meta.url, main);
