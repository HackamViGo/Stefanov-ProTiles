/**
 * @file commitlint for `origin/main..HEAD` (empty range OK).
 */

import { spawnSync } from "node:child_process";

import { invokeIfCli, runCheckMain } from "./cli/runCheckCli";

/**
 * Lints commit subjects on the current branch since origin/main.
 * Empty range (no commits ahead) exits successfully.
 *
 * @param repoRoot - Repository root.
 * @throws When commitlint reports an invalid subject in range.
 */
export function assertCommitlint(repoRoot: string = process.cwd()): void {
  const rangeCheck = spawnSync(
    "git",
    ["rev-list", "--count", "origin/main..HEAD"],
    { cwd: repoRoot, encoding: "utf8" },
  );
  if (rangeCheck.status !== 0) {
    // Missing origin/main: treat as empty-range OK for local clones without remote tip.
    process.stderr.write(
      "check-commitlint: origin/main unavailable — skipping range lint\n",
    );
    return;
  }
  const count = Number((rangeCheck.stdout || "0").trim());
  if (!Number.isFinite(count) || count === 0) {
    process.stderr.write("check-commitlint: empty range origin/main..HEAD\n");
    return;
  }

  const result = spawnSync(
    "pnpm",
    [
      "exec",
      "commitlint",
      "--from",
      "origin/main",
      "--to",
      "HEAD",
      "--verbose",
    ],
    { cwd: repoRoot, encoding: "utf8" },
  );
  if (result.status !== 0) {
    throw new Error(
      `check-commitlint:\n${result.stdout || ""}${result.stderr || ""}`,
    );
  }
}

function main(): void {
  runCheckMain("check-commitlint: OK\n", () => {
    assertCommitlint();
  });
}

invokeIfCli(import.meta.url, main);
