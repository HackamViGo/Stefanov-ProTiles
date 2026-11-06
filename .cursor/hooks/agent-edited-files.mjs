/**
 * Track agent-edited paths and run mapped package.json scripts on stop.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { normalizeRepoPath } from "./agent-lib.mjs";
import {
  loadPackageScriptNames,
  recordPackageScriptFailures,
  tailText,
} from "./agent-package-scripts.mjs";
import { resolveValidationScripts } from "./agent-validation-rules.mjs";

export const AGENT_EDITED_PATHS_FILE = ".agent/.agent-edited-paths.json";

/**
 * @param {string} repoPath
 */
export function shouldTrackAgentEdit(repoPath) {
  if (!repoPath) return false;
  if (repoPath.startsWith(".agent/")) return false;
  if (repoPath.startsWith(".tmp/")) return false;
  return true;
}

/**
 * @param {string} projectRoot
 * @param {string} rawPath absolute or repo-relative
 */
export function recordAgentEditedPath(projectRoot, rawPath) {
  const repoPath = toRepoPath(projectRoot, rawPath);
  if (!shouldTrackAgentEdit(repoPath)) return;

  const state = readEditedState(projectRoot);
  if (!state.paths.includes(repoPath)) {
    state.paths.push(repoPath);
    state.paths.sort();
  }
  writeEditedState(projectRoot, state);
}

/**
 * @param {string} projectRoot
 * @returns {string[]}
 */
export function listAgentEditedPaths(projectRoot) {
  return readEditedState(projectRoot).paths;
}

/**
 * @param {string} projectRoot
 */
export function clearAgentEditedPaths(projectRoot) {
  const file = path.join(projectRoot, AGENT_EDITED_PATHS_FILE);
  if (fs.existsSync(file)) fs.unlinkSync(file);
}

/**
 * @param {string} projectRoot
 * @returns {string | null} follow-up message when validation failed
 */
export function runStopValidationsForEditedFiles(projectRoot) {
  const paths = listAgentEditedPaths(projectRoot);
  if (paths.length === 0) return null;

  const scriptNames = loadPackageScriptNames(projectRoot);
  const toRun = resolveValidationScripts(paths, scriptNames);
  if (toRun.length === 0) {
    clearAgentEditedPaths(projectRoot);
    return null;
  }

  /** @type {{ script: string, output: string, exitCode: number }[]} */
  const failed = [];

  for (const script of toRun) {
    const command = `npm run ${script}`;
    const envExtra =
      script === "check:tsdoc"
        ? {
            CHECK_TSDOC_PATHS: paths
              .filter((p) => /\.tsx?$/.test(p) && !p.endsWith(".d.ts"))
              .join(","),
          }
        : {};
    const result = runNpmScript(projectRoot, script, envExtra);
    if (result.exitCode === 0) continue;

    recordPackageScriptFailures(
      projectRoot,
      command,
      [script],
      result.exitCode,
      tailText(result.output),
    );
    failed.push({
      script,
      output: result.output,
      exitCode: result.exitCode,
    });
    break;
  }

  if (failed.length > 0) {
    const item = failed[0];
    const samplePaths = paths.slice(0, 8);
    const more =
      paths.length > samplePaths.length
        ? ` (+${String(paths.length - samplePaths.length)} more)`
        : "";
    const lines = [
      "Stop hook ran validation from your edited files and a script failed:",
      `- failed: \`npm run ${item.script}\` (exit ${String(item.exitCode ?? 1)})`,
      `- triggered by edits under: ${samplePaths.map((p) => `\`${p}\``).join(", ")}${more}`,
      "Fix the errors, re-run the script, then finish the task.",
    ];
    const outTail = tailText(item.output, 1200);
    if (outTail) lines.push(`Output tail:\n${outTail}`);
    return lines.join("\n");
  }

  clearAgentEditedPaths(projectRoot);
  return null;
}

/**
 * @param {string} projectRoot
 * @param {string} rawPath
 */
function toRepoPath(projectRoot, rawPath) {
  if (typeof rawPath !== "string" || rawPath.trim() === "") return "";
  const normalized = normalizeRepoPath(rawPath);
  if (normalized && !path.isAbsolute(normalized)) return normalized;

  const abs = path.resolve(rawPath);
  const root = path.resolve(projectRoot);
  const relative = path.relative(root, abs);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return normalized;
  return normalizeRepoPath(relative);
}

/**
 * @param {string} projectRoot
 */
function readEditedState(projectRoot) {
  const file = path.join(projectRoot, AGENT_EDITED_PATHS_FILE);
  if (!fs.existsSync(file)) return { paths: [] };
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    const paths = Array.isArray(parsed.paths)
      ? parsed.paths.filter((p) => typeof p === "string").map(normalizeRepoPath)
      : [];
    return { paths: [...new Set(paths)].sort() };
  } catch {
    return { paths: [] };
  }
}

/**
 * @param {string} projectRoot
 * @param {{ paths: string[] }} state
 */
function writeEditedState(projectRoot, state) {
  const file = path.join(projectRoot, AGENT_EDITED_PATHS_FILE);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    JSON.stringify(
      { paths: state.paths, updatedAt: new Date().toISOString() },
      null,
      2,
    ),
    "utf8",
  );
}

/**
 * @param {string} projectRoot
 * @param {string} scriptName
 * @param {Record<string, string>} [envExtra]
 */
function runNpmScript(projectRoot, scriptName, envExtra = {}) {
  const result = spawnSync("npm", ["run", scriptName], {
    cwd: projectRoot,
    encoding: "utf8",
    env: { ...process.env, ...envExtra },
  });
  const exitCode = result.status ?? 1;
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
  return { exitCode, output };
}
