/**
 * @file reads a JSON file from the Data column.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * @param relativePath - Path under `content/`.
 * @throws {Error} When the path escapes the Data root.
 */
function assertUnderContentRoot(relativePath: string): void {
  const normalized = relativePath.replace(/\\/g, "/");
  if (normalized.includes("..") || !normalized.startsWith("content/")) {
    throw new Error(`Data path must stay under content/: ${relativePath}`);
  }
}

/**
 * Parses one Data file relative to the project root.
 *
 * @param relativePath - Path under `content/`.
 * @returns Parsed JSON as unknown for callers to narrow.
 */
export function readContentJson(relativePath: string): unknown {
  const normalized = relativePath.replace(/\\/g, "/");
  assertUnderContentRoot(normalized);
  const underContent = normalized.slice("content/".length);
  const file = join(process.cwd(), "content", underContent);
  return JSON.parse(readFileSync(file, "utf8")) as unknown;
}

/**
 * Formats a 1-based index as a two-digit step label.
 *
 * @param index - Zero-based index.
 * @returns A string like `01`.
 */
export function formatStepNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}
