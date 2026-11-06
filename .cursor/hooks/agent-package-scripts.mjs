/**
 * Track failed invocations of package.json scripts (Shell tool).
 */

import fs from "node:fs";
import path from "node:path";

export const PACKAGE_SCRIPT_FAILURES_FILE =
  ".agent/.package-script-failures.json";

/** pnpm verbs that are not script names when using `pnpm <word>`. */
const PNPM_CLI_VERBS = new Set([
  "add",
  "remove",
  "install",
  "i",
  "update",
  "up",
  "run",
  "exec",
  "dlx",
  "create",
  "why",
  "outdated",
  "list",
  "ls",
  "publish",
  "store",
  "config",
  "init",
  "import",
  "audit",
  "patch",
  "deploy",
  "approve-builds",
  "self-update",
  "setup",
  "unlink",
  "link",
  "pack",
  "prune",
  "rebuild",
  "root",
  "server",
  "start",
  "stop",
  "test",
  "help",
]);

/**
 * @param {string} projectRoot
 * @returns {string[]}
 */
export function loadPackageScriptNames(projectRoot) {
  const file = path.join(projectRoot, "package.json");
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    const scripts = parsed.scripts;
    if (typeof scripts !== "object" || scripts === null) return [];
    return Object.keys(scripts);
  } catch {
    return [];
  }
}

/**
 * @param {string} command
 * @param {string[]} scriptNames
 * @returns {string[]}
 */
export function extractInvokedPackageScripts(command, scriptNames) {
  if (typeof command !== "string" || command.trim() === "") return [];
  const scriptSet = new Set(scriptNames);
  /** @type {Set<string>} */
  const found = new Set();

  for (const match of command.matchAll(
    /\b(?:npm|pnpm)\s+run\s+([a-zA-Z0-9:_-]+)/g,
  )) {
    const name = match[1];
    if (scriptSet.has(name)) found.add(name);
  }

  for (const match of command.matchAll(/\bpnpm\s+([a-zA-Z0-9:_-]+)/g)) {
    const name = match[1];
    if (PNPM_CLI_VERBS.has(name)) continue;
    if (scriptSet.has(name)) found.add(name);
  }

  return [...found].sort();
}

/**
 * @param {unknown} toolOutput
 * @returns {number | null}
 */
export function parseShellExitCode(toolOutput) {
  if (typeof toolOutput !== "string" || toolOutput.trim() === "") return null;
  try {
    const parsed = JSON.parse(toolOutput);
    if (typeof parsed !== "object" || parsed === null) return null;
    if (typeof parsed.exitCode === "number") return parsed.exitCode;
    if (typeof parsed.exit_code === "number") return parsed.exit_code;
    return null;
  } catch {
    return null;
  }
}

/**
 * @param {string} text
 * @param {number} maxLen
 */
export function tailText(text, maxLen = 1500) {
  if (typeof text !== "string") return "";
  const trimmed = text.trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `…${trimmed.slice(-maxLen)}`;
}

/**
 * @param {string} projectRoot
 */
function readFailureState(projectRoot) {
  const file = path.join(projectRoot, PACKAGE_SCRIPT_FAILURES_FILE);
  if (!fs.existsSync(file)) return { failedScripts: {} };
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    const failedScripts =
      typeof parsed.failedScripts === "object" && parsed.failedScripts !== null
        ? parsed.failedScripts
        : {};
    return { failedScripts };
  } catch {
    return { failedScripts: {} };
  }
}

/**
 * @param {string} projectRoot
 * @param {{ failedScripts: Record<string, unknown> }} state
 */
function writeFailureState(projectRoot, state) {
  const file = path.join(projectRoot, PACKAGE_SCRIPT_FAILURES_FILE);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (Object.keys(state.failedScripts).length === 0) {
    if (fs.existsSync(file)) fs.unlinkSync(file);
    return;
  }
  fs.writeFileSync(
    file,
    JSON.stringify(
      {
        failedScripts: state.failedScripts,
        updatedAt: new Date().toISOString(),
      },
      null,
      2,
    ),
    "utf8",
  );
}

/**
 * @param {string} projectRoot
 * @param {string} command
 * @param {string[]} scriptNames
 * @param {number | null} exitCode
 * @param {string} outputHint
 */
export function recordPackageScriptFailures(
  projectRoot,
  command,
  scriptNames,
  exitCode,
  outputHint,
) {
  if (scriptNames.length === 0) return;
  const state = readFailureState(projectRoot);
  const at = new Date().toISOString();
  for (const name of scriptNames) {
    state.failedScripts[name] = {
      command,
      exitCode,
      outputTail: outputHint,
      recordedAt: at,
    };
  }
  writeFailureState(projectRoot, state);
}

/**
 * @param {string} projectRoot
 * @param {string[]} scriptNames
 */
export function clearPackageScriptFailures(projectRoot, scriptNames) {
  if (scriptNames.length === 0) return;
  const state = readFailureState(projectRoot);
  let changed = false;
  for (const name of scriptNames) {
    if (name in state.failedScripts) {
      delete state.failedScripts[name];
      changed = true;
    }
  }
  if (changed) writeFailureState(projectRoot, state);
}

/**
 * @param {string} projectRoot
 * @returns {{ name: string, command: string, exitCode: number | null, outputTail: string }[]}
 */
export function listPendingPackageScriptFailures(projectRoot) {
  const state = readFailureState(projectRoot);
  return Object.entries(state.failedScripts)
    .map(([name, raw]) => {
      const entry =
        typeof raw === "object" && raw !== null
          ? /** @type {Record<string, unknown>} */ (raw)
          : {};
      return {
        name,
        command: typeof entry.command === "string" ? entry.command : "",
        exitCode: typeof entry.exitCode === "number" ? entry.exitCode : null,
        outputTail:
          typeof entry.outputTail === "string" ? entry.outputTail : "",
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * @param {string} projectRoot
 * @returns {string | null}
 */
export function formatPackageScriptFailureStopMessage(projectRoot) {
  const pending = listPendingPackageScriptFailures(projectRoot);
  if (pending.length === 0) return null;

  const lines = pending.map((item) => {
    const code =
      item.exitCode === null
        ? "unknown exit code"
        : `exit ${String(item.exitCode)}`;
    return `- \`${item.name}\` (${code}) from \`${item.command}\``;
  });

  return [
    "One or more package.json scripts failed and must pass before you finish:",
    ...lines,
    "Fix the errors, re-run the failing script(s) (e.g. `npm run check`), and only then complete the task.",
  ].join("\n");
}
