/**
 * Track failed invocations of package.json scripts (Shell tool).
 */

import fs from "node:fs";
import path from "node:path";
import { updateSession, readSession } from "./agent-session.mjs";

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

/** @param {unknown} value */
function asObject(value) {
  if (typeof value === "object" && value !== null) return value;
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value);
    return typeof parsed === "object" && parsed !== null ? parsed : null;
  } catch {
    return null;
  }
}

/** @param {unknown} record */
function pickExitCode(record) {
  const obj = asObject(record);
  if (!obj) return null;
  for (const key of ["exitCode", "exit_code", "code", "status"]) {
    if (typeof obj[key] === "number") return obj[key];
  }
  return null;
}

/**
 * Plain text of a shell tool output, whatever shape the hook payload uses.
 *
 * @param {unknown} toolOutput
 * @returns {string}
 */
export function shellOutputText(toolOutput) {
  const obj = asObject(toolOutput);
  if (obj) {
    for (const key of ["stdout", "output", "stderr"]) {
      if (typeof obj[key] === "string" && obj[key] !== "") return obj[key];
    }
    return "";
  }
  return typeof toolOutput === "string" ? toolOutput : "";
}

const FAILURE_MARKER = /ELIFECYCLE|Command failed|ERR_PNPM/;

/**
 * Exit code of a Shell tool call. Order: structured fields on the output,
 * then on the payload itself, then the text (`exit code N`, pnpm failure
 * markers). A non-empty output without any failure marker counts as 0, so a
 * green re-run can still clear an earlier failure.
 *
 * @param {unknown} toolOutput
 * @param {unknown} [payload] the whole hook payload
 * @returns {number | null}
 */
export function parseShellExitCode(toolOutput, payload = {}) {
  const structured = pickExitCode(toolOutput) ?? pickExitCode(payload);
  if (structured !== null) return structured;

  const payloadObj = asObject(payload);
  const errMsg =
    payloadObj && typeof payloadObj.error_message === "string"
      ? payloadObj.error_message
      : "";
  const texts = [shellOutputText(toolOutput), errMsg].filter(
    (t) => typeof t === "string" && t.trim() !== "",
  );

  for (const text of texts) {
    const stated = text.match(/exit(?:ed)?(?: with)? code[:\s]+(\d+)/i);
    if (stated) return Number(stated[1]);
  }
  for (const text of texts) {
    if (FAILURE_MARKER.test(text)) return 1;
  }
  return texts.length === 0 ? null : 0;
}

/** Scripts whose failure can hide a real bug (types, tests, build). */
const STICKY_SCRIPTS = /^(test|build|check$|check:full|lint:types|typecheck)/;
const STICKY_GATE_OUTPUT = /gates: FAIL (tsc|vitest)/;

/**
 * Only failures that can hide a real bug (types, tests, build) arm the "save
 * to knowledge-memory" reminder; lint, format and tier-0/1 style failures do not.
 *
 * @param {string} name
 * @param {string} outputHint
 */
function armsSaveReminder(name, outputHint) {
  return STICKY_SCRIPTS.test(name) || STICKY_GATE_OUTPUT.test(outputHint);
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
 * Record failed scripts/gates in this conversation's state (also sets the sticky `failed` flag).
 *
 * @param {string} projectRoot
 * @param {string} id conversation id
 * @param {string} command
 * @param {string[]} scriptNames
 * @param {number | null} exitCode
 * @param {string} outputHint
 */
export function recordPackageScriptFailures(
  projectRoot,
  id,
  command,
  scriptNames,
  exitCode,
  outputHint,
) {
  if (scriptNames.length === 0) return;
  const at = new Date().toISOString();
  updateSession(projectRoot, id, (session) => {
    if (scriptNames.some((name) => armsSaveReminder(name, outputHint))) {
      session.failed = true;
    }
    for (const name of scriptNames) {
      session.failures[name] = {
        command,
        exitCode,
        outputTail: outputHint,
        recordedAt: at,
      };
    }
  });
}

/**
 * @param {string} projectRoot
 * @param {string} id conversation id
 * @param {string[]} scriptNames
 */
export function clearPackageScriptFailures(projectRoot, id, scriptNames) {
  if (scriptNames.length === 0) return;
  const pending = readSession(projectRoot, id).failures;
  if (!scriptNames.some((name) => name in pending)) return;
  updateSession(projectRoot, id, (session) => {
    for (const name of scriptNames) delete session.failures[name];
  });
}

/**
 * @param {string} projectRoot
 * @param {string} id conversation id
 * @returns {{ name: string, command: string, exitCode: number | null }[]}
 */
export function listPendingPackageScriptFailures(projectRoot, id) {
  return Object.entries(readSession(projectRoot, id).failures)
    .map(([name, raw]) => {
      const entry = typeof raw === "object" && raw !== null ? raw : {};
      return {
        name,
        command: typeof entry.command === "string" ? entry.command : "",
        exitCode: typeof entry.exitCode === "number" ? entry.exitCode : null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * @param {string} projectRoot
 * @param {string} id conversation id
 * @returns {string | null}
 */
export function formatPackageScriptFailureStopMessage(projectRoot, id) {
  const pending = listPendingPackageScriptFailures(projectRoot, id);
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
    "Fix the errors, re-run the same failing script name(s) shown above (not the full `pnpm run check` unless you need tier 2), and only then complete the task.",
  ].join("\n");
}
