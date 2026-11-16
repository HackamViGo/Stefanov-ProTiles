/**
 * @file Runs pinned actionlint against `.github/workflows/*.yml`.
 */

import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";

import { invokeIfCli, runCheckMain } from "../cli/runCheckCli";
import { ensureActionlint } from "./ensure-actionlint";

/**
 * Lints workflow YAML with the pinned linux-x64 actionlint binary.
 *
 * @param repoRoot - Repository root.
 * @throws When no workflows exist or actionlint exits non-zero.
 */
export function runActionlint(repoRoot: string = process.cwd()): void {
  const bin = ensureActionlint(repoRoot);
  const workflowsDir = join(repoRoot, ".github", "workflows");
  const files = readdirSync(workflowsDir)
    .filter((name) => name.endsWith(".yml") || name.endsWith(".yaml"))
    .map((name) => join(workflowsDir, name))
    .sort();
  if (files.length === 0) {
    throw new Error(
      "run-actionlint: no workflow files under .github/workflows",
    );
  }
  const result = spawnSync(bin, files, {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(
      `run-actionlint:\n${result.stdout || ""}${result.stderr || ""}`,
    );
  }
}

function main(): void {
  runCheckMain("run-actionlint: OK\n", () => {
    runActionlint();
  });
}

invokeIfCli(import.meta.url, main);
