/**
 * @file Shared temp-repo fixtures for layout and contract tests.
 */

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

/**
 * Creates a unique directory under the OS temp folder.
 *
 * @param prefix - mkdtemp name prefix (must end with `-` or similar).
 * @returns Absolute path to the new directory.
 */
export function createTempRepo(prefix: string): string {
  return mkdtempSync(join(tmpdir(), prefix));
}

/**
 * Writes a file under a temp repo, creating parent directories as needed.
 *
 * @param repoRoot - Temporary repository root.
 * @param relPath - Path relative to repoRoot (POSIX segments).
 * @param body - File contents.
 */
export function writeRepoFile(
  repoRoot: string,
  relPath: string,
  body: string | Buffer = "export {}\n",
): void {
  const abs = join(repoRoot, relPath);
  mkdirSync(join(abs, ".."), { recursive: true });
  writeFileSync(abs, body);
}

/**
 * Minimal contracts tree: `src/contracts/home/homePage.ts`.
 *
 * @param repoRoot - Temporary repository root.
 */
export function seedContractsHomePage(repoRoot: string): void {
  writeRepoFile(repoRoot, "src/contracts/home/homePage.ts");
}

/**
 * Minimal logic tree: `src/logic/home/loadHomePage.ts`.
 *
 * @param repoRoot - Temporary repository root.
 */
export function seedLogicHomeLoader(repoRoot: string): void {
  writeRepoFile(repoRoot, "src/logic/home/loadHomePage.ts");
}
