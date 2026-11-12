/**
 * @file ADR-0003 placement: forbidden paths after migration (static tree checks).
 */

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const FORBIDDEN_PLACEMENT_PATHS = [
  join("src", "ui", "components", "organisms", "shared", "CtaBanner.tsx"),
  join("src", "logic", "site", "pricingTypes.ts"),
  join("src", "logic", "site", "loadPricingCatalog.ts"),
] as const;

function fail(message: string): never {
  throw new Error(`check-placement-rules: ${message}`);
}

/**
 * Fails when known misplaced modules still exist on disk.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 */
export function assertPlacementRules(repoRoot: string = process.cwd()): void {
  for (const rel of FORBIDDEN_PLACEMENT_PATHS) {
    if (existsSync(join(repoRoot, rel))) {
      fail(`forbidden path still present: ${rel}`);
    }
  }

  const homeCta = join(
    repoRoot,
    "src",
    "ui",
    "components",
    "organisms",
    "home",
    "CtaBanner.tsx",
  );
  if (!existsSync(homeCta)) {
    fail(`expected home-only CtaBanner at ${homeCta}`);
  }
}

/** CLI entry (also invoked from tests for coverage). */
export function main(): void {
  try {
    assertPlacementRules();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
  process.stderr.write("check-placement-rules: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
