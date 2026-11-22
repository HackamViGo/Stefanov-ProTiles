// Blueprint pattern — product: src/logic/shared/readContentJson.ts (repo content/ root).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BLUEPRINT_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * @param relativePath - Path under blueprint `content/` (product: under repo `content/`).
 */
export function readContentJson(relativePath: string): unknown {
  const normalized = relativePath.replace(/\\/g, "/");
  if (!normalized.startsWith("content/") || normalized.includes("..")) {
    throw new Error(`Data path must stay under content/: ${relativePath}`);
  }
  const file = join(BLUEPRINT_ROOT, normalized);
  return JSON.parse(readFileSync(file, "utf8")) as unknown;
}
