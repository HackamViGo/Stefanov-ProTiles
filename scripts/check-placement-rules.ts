/**
 * @file ADR-0003 placement: forbidden paths after migration (static tree checks).
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { runCheckMain, invokeIfCli } from "./cli/runCheckCli";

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
  runCheckMain("check-placement-rules: OK\n", () => {
    assertPlacementRules();
  });
}

invokeIfCli(import.meta.url, main);
