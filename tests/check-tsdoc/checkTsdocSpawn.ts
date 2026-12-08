/**
 * @file Shared spawn helpers for check-tsdoc gate tests.
 */

import { spawnSync, type SpawnSyncReturns } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);
const script = path.join(root, "scripts/check-tsdoc.ts");

/**
 * Builds a child env without Vitest coverage hooks or stale CHECK_TSDOC_*.
 *
 * @param overrides - Optional env entries merged last.
 * @returns Env safe for spawning the real gate script.
 */
function gateChildEnv(overrides?: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const merged: NodeJS.ProcessEnv = { ...process.env, ...overrides };
  const childEnv = Object.fromEntries(
    Object.entries(merged).filter(([key]) => {
      if (key.startsWith("VITEST_")) return false;
      if (key === "NODE_V8_COVERAGE") return false;
      if (key === "NODE_OPTIONS") return false;
      if (
        overrides?.["CHECK_TSDOC_ROOT"] === undefined &&
        key === "CHECK_TSDOC_ROOT"
      ) {
        return false;
      }
      if (
        overrides?.["CHECK_TSDOC_PATHS"] === undefined &&
        key === "CHECK_TSDOC_PATHS"
      ) {
        return false;
      }
      return true;
    }),
  ) as NodeJS.ProcessEnv;
  return childEnv;
}

/**
 * Runs `scripts/check-tsdoc.ts` with optional env overrides.
 *
 * @param env - Extra environment variables merged onto a scrubbed baseline.
 * @returns Synchronous spawn result from Node.
 */
export function runCheckTsdoc(
  env?: NodeJS.ProcessEnv,
): SpawnSyncReturns<string> {
  return spawnSync("node", [script], {
    cwd: root,
    encoding: "utf8",
    env: gateChildEnv(env),
  });
}

/** Repo root used by check-tsdoc negative-test temp trees. */
export const checkTsdocRepoRoot = root;
