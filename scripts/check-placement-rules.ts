/**
 * @file ADR-0003 placement: forbidden paths after migration (static tree checks).
 */

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const FORBIDDEN_PATHS = [
  join("src", "ui", "components", "organisms", "shared", "CtaBanner.tsx"),
  join("src", "logic", "site", "pricingTypes.ts"),
  join("src", "logic", "site", "loadPricingCatalog.ts"),
] as const;

function fail(message: string): never {
  console.error(`check-placement-rules: ${message}`);
  process.exit(1);
}

/**
 * Fails when known misplaced modules still exist on disk.
 */
export function assertPlacementRules(): void {
  for (const rel of FORBIDDEN_PATHS) {
    if (existsSync(rel)) {
      fail(`forbidden path still present: ${rel}`);
    }
  }

  const homeCta = join(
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

function main(): void {
  assertPlacementRules();
  process.stderr.write("check-placement-rules: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
