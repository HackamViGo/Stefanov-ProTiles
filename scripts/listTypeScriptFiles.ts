/**
 * @file walk a directory tree and collect `.ts` file paths.
 */

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * Lists every `.ts` file under `dir` (recursive).
 *
 * @param dir - Root directory to walk.
 * @param acc - Accumulator for recursive calls.
 * @returns All `.ts` file paths found under `dir`.
 */
export function listTypeScriptFiles(dir: string, acc: string[] = []): string[] {
  if (!existsSync(dir)) {
    return acc;
  }
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      listTypeScriptFiles(full, acc);
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      acc.push(full);
    }
  }
  return acc;
}
