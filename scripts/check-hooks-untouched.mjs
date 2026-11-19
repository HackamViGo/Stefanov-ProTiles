/** @file Blocks staged changes to tracked `.cursor/hooks*`; owner override OWNER_HOOKS_COMMIT=1 + key. */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const KEY_REL = ".USER/owner-hooks-key.txt";

function repoRoot() {
  const result = spawnSync("git", ["rev-parse", "--show-toplevel"], {
    encoding: "utf8",
  });
  return result.status === 0 ? result.stdout.trim() : process.cwd();
}

function stagedPaths() {
  const result = spawnSync(
    "git",
    ["diff", "--cached", "--name-only", "--diff-filter=ACMR"],
    { encoding: "utf8" },
  );
  if (result.status !== 0) {
    process.stderr.write(
      `check-hooks-untouched: git diff --cached failed\n${result.stderr ?? ""}`,
    );
    process.exit(1);
  }
  return (result.stdout ?? "")
    .trim()
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function ownerOverrideActive() {
  return (
    process.env["OWNER_HOOKS_COMMIT"] === "1" &&
    existsSync(join(repoRoot(), KEY_REL))
  );
}

const hookPaths = stagedPaths().filter(
  (rel) => rel === ".cursor/hooks.json" || rel.startsWith(".cursor/hooks/"),
);

if (hookPaths.length > 0) {
  if (ownerOverrideActive()) {
    process.stderr.write(
      `check-hooks-untouched: owner override active (${hookPaths.length} hook paths staged)\n`,
    );
  } else {
    process.stderr.write(
      "check-hooks-untouched: refuse commit that changes tracked Cursor hooks (owner-only):\n",
    );
    for (const path of hookPaths) {
      process.stderr.write(`  ${path}\n`);
    }
    process.exit(1);
  }
}
