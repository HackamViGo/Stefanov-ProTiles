/**
 * @file File-scoped frontmatter check for agent tier 0 (no git staged list).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  isFrontmatterExempt,
  validateFrontmatterText,
} from "../validate-frontmatter";

/**
 * Validates frontmatter for the given repo-relative markdown paths.
 *
 * @param repoRoot - Repository root.
 * @param relPaths - Paths relative to the repo root.
 * @returns Checked count and error messages.
 */
export function checkFrontmatterFiles(
  repoRoot: string,
  relPaths: string[],
): { ok: boolean; errors: string[]; checked: number } {
  const errors: string[] = [];
  let checked = 0;

  for (const rel of relPaths) {
    if (!rel.endsWith(".md")) continue;
    if (isFrontmatterExempt(rel)) continue;
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) {
      errors.push(`${rel}: file missing`);
      continue;
    }
    const text = fs.readFileSync(abs, "utf8");
    errors.push(...validateFrontmatterText(rel, text, { repoRoot }));
    checked += 1;
  }

  return { ok: errors.length === 0, errors, checked };
}

function main(): void {
  const files = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
  const result = checkFrontmatterFiles(process.cwd(), files);
  process.stderr.write(
    `frontmatter-files: checked ${String(result.checked)}, failures ${String(result.errors.length)}\n`,
  );
  for (const err of result.errors) {
    process.stderr.write(`${err}\n`);
  }
  process.exit(result.ok ? 0 : 1);
}

const entry = process.argv[1];
if (
  entry !== undefined &&
  path.resolve(fileURLToPath(import.meta.url)) === path.resolve(entry)
) {
  main();
}
