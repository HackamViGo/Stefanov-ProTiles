/**
 * @file validates frontmatter only on staged `.md` files (pre-commit helper).
 */

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  isFrontmatterExempt,
  validateFrontmatterText,
} from "./validate-frontmatter";

/**
 * Returns repo-relative paths of staged markdown files.
 *
 * @param repoRoot - Repository root.
 * @returns Forward-slash paths staged for commit.
 */
export function listStagedMarkdownPaths(repoRoot: string): string[] {
  const output = execFileSync(
    "git",
    ["diff", "--cached", "--name-only", "--diff-filter=ACM"],
    { cwd: repoRoot, encoding: "utf8" },
  );
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((entry) => entry.length > 0 && entry.endsWith(".md"));
}

/**
 * Validates frontmatter for staged markdown only.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 * @throws When any staged markdown file fails validation.
 */
export function assertFrontmatterStaged(
  repoRoot: string = process.cwd(),
): void {
  const paths = listStagedMarkdownPaths(repoRoot);
  if (paths.length === 0) {
    return;
  }

  const errors: string[] = [];
  for (const rel of paths) {
    if (isFrontmatterExempt(rel)) {
      continue;
    }
    const text = readFileSync(resolve(repoRoot, rel), "utf8");
    errors.push(...validateFrontmatterText(rel, text));
  }

  if (errors.length > 0) {
    throw new Error(`check-frontmatter-staged:\n${errors.join("\n")}`);
  }

  process.stderr.write(
    `check-frontmatter-staged: validated ${String(paths.length)} staged .md file(s)\n`,
  );
}

function main(): void {
  try {
    assertFrontmatterStaged();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
