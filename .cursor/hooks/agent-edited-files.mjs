/**
 * Track agent-edited paths (per conversation) and run gate tier 1 on stop.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  clearPackageScriptFailures,
  recordPackageScriptFailures,
  tailText,
} from "./agent-package-scripts.mjs";
import { readSession, updateSession } from "./agent-session.mjs";
import { toRepoPath } from "./agent-lib.mjs";

const GATE_TIER1_NAME = "gates:tier1";

/**
 * @param {string} repoPath
 */
export function shouldTrackAgentEdit(repoPath) {
  if (!repoPath) return false;
  if (path.isAbsolute(repoPath)) return false;
  return ![
    ".agent/",
    ".agents/",
    ".tmp/",
    ".cursor/",
    ".artefacts/",
    ".scratch/",
    ".USER/",
  ].some((prefix) => repoPath.startsWith(prefix));
}

/**
 * @param {string} projectRoot
 * @param {string} id conversation id
 * @param {string} rawPath absolute or repo-relative
 */
export function recordAgentEditedPath(projectRoot, id, rawPath) {
  const repoPath = toRepoPath(projectRoot, rawPath);
  if (!shouldTrackAgentEdit(repoPath)) return;
  updateSession(projectRoot, id, (session) => {
    if (!session.edited.includes(repoPath)) session.edited.push(repoPath);
    session.touched = [
      ...session.touched.filter((p) => p !== repoPath),
      repoPath,
    ];
  });
}

/**
 * Runs tier 1 on files edited since the last green run.
 *
 * @param {string} projectRoot
 * @param {string} id conversation id
 * @returns {string | null} follow-up message when validation failed
 */
export function runStopValidationsForEditedFiles(projectRoot, id) {
  const tracked = readSession(projectRoot, id).edited;
  const paths = tracked
    .filter((p) => fs.existsSync(path.join(projectRoot, p)))
    .sort();
  if (paths.length !== tracked.length) {
    // Deleted files have nothing left to validate: drop them from the state.
    updateSession(projectRoot, id, (session) => {
      session.edited = session.edited.filter((p) =>
        fs.existsSync(path.join(projectRoot, p)),
      );
    });
  }
  if (paths.length === 0) return null;

  const args = [
    "exec",
    "tsx",
    "scripts/gates/run.ts",
    "--tier=1",
    `--files=${paths.join(",")}`,
  ];
  const command = `pnpm ${args.join(" ")}`;
  const result = spawnSync("pnpm", args, {
    cwd: projectRoot,
    encoding: "utf8",
    env: process.env,
  });
  const exitCode = result.status ?? 1;
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;

  if (exitCode === 0) {
    updateSession(projectRoot, id, (session) => {
      session.edited = [];
    });
    clearPackageScriptFailures(projectRoot, id, [GATE_TIER1_NAME]);
    return null;
  }

  recordPackageScriptFailures(
    projectRoot,
    id,
    command,
    [GATE_TIER1_NAME],
    exitCode,
    tailText(output),
  );

  const samplePaths = paths.slice(0, 8);
  const more =
    paths.length > samplePaths.length
      ? ` (+${String(paths.length - samplePaths.length)} more)`
      : "";
  const lines = [
    "Stop hook ran gate tier 1 on your edited files and one or more checks failed:",
    `- command: \`${command}\` (exit ${String(exitCode)})`,
    `- edited paths: ${samplePaths.map((p) => `\`${p}\``).join(", ")}${more}`,
    "Fix every named failing check in the output, re-run the same tier-1 command, then finish.",
  ];
  const outTail = tailText(output, 2000);
  if (outTail) lines.push(`Output tail:\n${outTail}`);
  return lines.join("\n");
}
