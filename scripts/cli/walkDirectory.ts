/**
 * @file Recursive directory walk shared by check scripts.
 */

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * Visits every file under `dir`, calling `onFile` with absolute path and name.
 *
 * @param dir - Absolute directory to walk (missing dirs are skipped).
 * @param onFile - Callback for each regular file.
 */
export function walkDirectory(
  dir: string,
  onFile: (fullPath: string, name: string) => void,
): void {
  if (!existsSync(dir)) {
    return;
  }
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDirectory(full, onFile);
      continue;
    }
    if (entry.isFile()) {
      onFile(full, entry.name);
    }
  }
}
