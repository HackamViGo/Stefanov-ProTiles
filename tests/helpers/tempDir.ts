/**
 * @file Fixed-root temp directories for tests under .tmp/test-tmp (never os.tmpdir).
 */

import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { onTestFinished } from "vitest";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** Absolute path to the shared test temp root (under repo .tmp/). */
export const TEST_TMP_ROOT = resolve(REPO_ROOT, ".tmp", "test-tmp");

const tracked = new Set<string>();

mkdirSync(TEST_TMP_ROOT, { recursive: true });

/**
 * Ensures {@link target} resolves inside {@link TEST_TMP_ROOT}.
 *
 * @param target - Candidate path to remove or validate.
 * @throws {Error} When the path is the temp root or outside it.
 */
export function assertRemovableTempPath(target: string): void {
  const resolved = resolve(target);
  const root = resolve(TEST_TMP_ROOT);
  if (resolved === root) {
    throw new Error("Refusing to remove the test temp root itself");
  }
  if (!resolved.startsWith(`${root}/`)) {
    throw new Error(
      `Refusing path outside test temp root (${root}): ${resolved}`,
    );
  }
}

function removeDir(dir: string): void {
  assertRemovableTempPath(dir);
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {
    /* best-effort on exit */
  }
  tracked.delete(dir);
}

function flushTracked(): void {
  for (const dir of [...tracked]) {
    removeDir(dir);
  }
}

process.on("exit", () => {
  flushTracked();
});

/**
 * Creates a unique directory under {@link TEST_TMP_ROOT}.
 *
 * @param prefix - mkdtemp prefix (e.g. `app-routes-`); must be safe for filenames.
 * @returns Absolute path to the new directory.
 */
export function makeTempDir(prefix: string): string {
  mkdirSync(TEST_TMP_ROOT, { recursive: true });
  const dir = mkdtempSync(join(TEST_TMP_ROOT, prefix));
  tracked.add(dir);
  onTestFinished(() => {
    removeDir(dir);
  });
  return dir;
}
