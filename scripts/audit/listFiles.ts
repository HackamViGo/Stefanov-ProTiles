/**
 * @file docs/standards/testing.md — walk repo trees for audit scanners.
 */

import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const DEFAULT_IGNORE = new Set(["node_modules", ".next", ".git", "audit"]);

/**
 * Lists files under a directory whose names end with one of the given suffixes.
 *
 * @param rootDir - Absolute directory to walk.
 * @param suffixes - File suffixes to include (e.g. `.tsx`).
 * @returns Absolute file paths.
 */
export function listFilesUnder(rootDir: string, suffixes: string[]): string[] {
  const out: string[] = [];

  function walk(dir: string): void {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) {
        if (!DEFAULT_IGNORE.has(name)) {
          walk(full);
        }
        continue;
      }
      if (suffixes.some((suffix) => name.endsWith(suffix))) {
        out.push(full);
      }
    }
  }

  walk(rootDir);
  return out;
}
