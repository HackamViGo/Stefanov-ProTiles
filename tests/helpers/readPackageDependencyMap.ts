/**
 * @file Shared helper: merged package.json dependencies + devDependencies.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Reads package.json and merges dependencies with devDependencies.
 *
 * @param repoRoot - Repository root that contains package.json.
 * @returns Merged name → version map (devDependencies win on key clash).
 */
export function readPackageDependencyMap(
  repoRoot: string,
): Record<string, string> {
  const pkg = JSON.parse(
    readFileSync(join(repoRoot, "package.json"), "utf8"),
  ) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  return { ...pkg.dependencies, ...pkg.devDependencies };
}
