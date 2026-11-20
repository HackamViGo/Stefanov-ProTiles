/**
 * @file Shared spawn helpers for check-tsdoc gate tests.
 */

import { spawnSync, type SpawnSyncReturns } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const script = path.join(root, "scripts/check-tsdoc.ts");

/**
 * Runs `scripts/check-tsdoc.ts` with optional env overrides.
 *
 * @param env - Extra environment variables merged onto `process.env`.
 * @returns Synchronous spawn result from Node.
 */
export function runCheckTsdoc(
  env?: NodeJS.ProcessEnv,
): SpawnSyncReturns<string> {
  return spawnSync("node", [script], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, ...env },
  });
}

/** Repo root used by check-tsdoc negative-test temp trees. */
export const checkTsdocRepoRoot = root;

/** Absolute path to the check-tsdoc gate script. */
export const checkTsdocScriptPath = script;
