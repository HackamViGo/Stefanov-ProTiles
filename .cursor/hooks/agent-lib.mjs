/**
 * Shared helpers for .agent task lock hooks (project-relative paths).
 */

import fs from "node:fs";
import path from "node:path";

export const TASKS_DIR = ".agent/tasks";
export const LOCK_DIR = path.join(TASKS_DIR, "lock");
export const ACTIVE_DIR = path.join(TASKS_DIR, "active");
export const STOP_REMINDER_ONCE_FILE = ".agent/.stop-followup-once.json";

export const STOP_FOLLOWUP_COMMIT_DISCLAIMER =
  "Only applies if the user has not explicitly asked you to wait for their consent before committing.";

/**
 * @param {string[]} activeFiles
 * @param {string[]} lockStems
 */
export function stopReminderStateKey(activeFiles, lockStems) {
  const actives = [...activeFiles].sort().join(",");
  const locks = [...lockStems].sort().join(",");
  return `${actives}::${locks}`;
}

export function clearStopReminderIfIdle(projectRoot) {
  const activeDir = path.join(projectRoot, ACTIVE_DIR);
  const hasActive =
    fs.existsSync(activeDir) &&
    fs.readdirSync(activeDir).some((name) => name.endsWith(".json"));
  const hasLocks = listLockStems(projectRoot).length > 0;
  if (hasActive || hasLocks) return;
  const file = path.join(projectRoot, STOP_REMINDER_ONCE_FILE);
  if (fs.existsSync(file)) fs.unlinkSync(file);
}

/**
 * @param {string} stateKey
 */
export function stopReminderAlreadySent(projectRoot, stateKey) {
  const file = path.join(projectRoot, STOP_REMINDER_ONCE_FILE);
  if (!fs.existsSync(file)) return false;
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return parsed.stateKey === stateKey;
  } catch {
    return false;
  }
}

/**
 * @param {string} stateKey
 */
export function markStopReminderSent(projectRoot, stateKey) {
  const file = path.join(projectRoot, STOP_REMINDER_ONCE_FILE);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    JSON.stringify({ stateKey, sentAt: new Date().toISOString() }, null, 2),
    "utf8",
  );
}

const STOP_REMINDER_LOCK_FILE = `${STOP_REMINDER_ONCE_FILE}.lock`;
const STOP_REMINDER_LOCK_STALE_MS = 30_000;

function removeStopReminderLock(projectRoot) {
  const lockFile = path.join(projectRoot, STOP_REMINDER_LOCK_FILE);
  if (!fs.existsSync(lockFile)) return;
  try {
    const stat = fs.statSync(lockFile);
    if (Date.now() - stat.mtimeMs > STOP_REMINDER_LOCK_STALE_MS) {
      fs.unlinkSync(lockFile);
    }
  } catch {
    /* ignore */
  }
}

/**
 * Atomically decide whether this process should emit the stop follow-up.
 * Serializes concurrent stop hooks via an exclusive lock file.
 *
 * @returns {boolean}
 */
export function tryClaimStopReminderSend(projectRoot, stateKey) {
  removeStopReminderLock(projectRoot);
  const lockFile = path.join(projectRoot, STOP_REMINDER_LOCK_FILE);
  fs.mkdirSync(path.dirname(lockFile), { recursive: true });

  let lockFd;
  try {
    lockFd = fs.openSync(lockFile, "wx");
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      err.code === "EEXIST"
    ) {
      return false;
    }
    throw err;
  }

  try {
    if (stopReminderAlreadySent(projectRoot, stateKey)) {
      return false;
    }
    markStopReminderSent(projectRoot, stateKey);
    return true;
  } finally {
    fs.closeSync(lockFd);
    try {
      fs.unlinkSync(lockFile);
    } catch {
      /* ignore */
    }
  }
}

export function normalizeRepoPath(raw) {
  if (typeof raw !== "string" || raw.trim() === "") return "";
  return raw.replace(/\\/g, "/").replace(/^\.\//, "");
}

export function isAgentMetaPath(repoPath) {
  return repoPath.startsWith(".agent/");
}

export function listLockStems(projectRoot) {
  const dir = path.join(projectRoot, LOCK_DIR);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => name.slice(0, -5));
}

export function loadLockOwners(projectRoot) {
  /** @type {Map<string, string[]>} */
  const ownersByPath = new Map();
  const dir = path.join(projectRoot, LOCK_DIR);
  if (!fs.existsSync(dir)) return ownersByPath;

  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith(".json")) continue;
    const stem = name.slice(0, -5);
    const filePath = path.join(dir, name);
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch {
      continue;
    }
    const files = Array.isArray(parsed.files) ? parsed.files : [];
    for (const entry of files) {
      const normalized = normalizeRepoPath(entry);
      if (!normalized) continue;
      const list = ownersByPath.get(normalized) ?? [];
      if (!list.includes(stem)) list.push(stem);
      ownersByPath.set(normalized, list);
    }
  }
  return ownersByPath;
}

export function getSingleActiveStem(projectRoot) {
  const dir = path.join(projectRoot, ACTIVE_DIR);
  if (!fs.existsSync(dir)) return null;
  const actives = fs.readdirSync(dir).filter((name) => name.endsWith(".json"));
  if (actives.length !== 1) return null;
  return actives[0].slice(0, -5);
}

export function summarizeLocks(projectRoot) {
  const stems = listLockStems(projectRoot);
  const owners = loadLockOwners(projectRoot);
  const paths = [...owners.keys()].sort();
  const activeStem = getSingleActiveStem(projectRoot);
  return { stems, paths, activeStem, owners };
}

/**
 * @param {unknown} hookInput
 * @returns {string}
 */
export function extractEditPath(hookInput) {
  if (typeof hookInput !== "object" || hookInput === null) return "";
  const record = hookInput;
  const args =
    record.tool_input ??
    record.toolInput ??
    record.arguments ??
    record.input ??
    {};
  if (typeof args !== "object" || args === null) return "";
  const a = args;
  const candidate =
    a.path ??
    a.file_path ??
    a.filePath ??
    a.target ??
    a.file ??
    a.notebook_path;
  return normalizeRepoPath(typeof candidate === "string" ? candidate : "");
}

export function readStdinJson() {
  const raw = fs.readFileSync(0, "utf8");
  if (raw.trim() === "") return {};
  return JSON.parse(raw);
}

export function allowPreToolUse() {
  process.stdout.write(JSON.stringify({ permission: "allow" }));
}

/**
 * Writes deny JSON to stdout then exits the process — callers never return (exit code 2).
 *
 * @param {string} agentMessage
 * @param {string} [userMessage]
 * @returns {never}
 */
export function denyPreToolUse(agentMessage, userMessage) {
  const payload = {
    permission: "deny",
    agent_message: agentMessage,
  };
  if (userMessage) payload.user_message = userMessage;
  process.stdout.write(JSON.stringify(payload));
  process.exit(2);
}
