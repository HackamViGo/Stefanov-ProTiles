/**
 * Deny agent access to repo-local owner secrets under `.USER/` (gitignored).
 */

import path from "node:path";

import { normalizeRepoPath } from "./agent-lib.mjs";

/** Repo-relative directory name for local owner secrets. */
export const USER_SECRETS_DIR = ".USER";

/**
 * @param {string} repoPath Normalized repo-relative path (POSIX).
 * @returns {boolean}
 */
export function isUnderUserSecrets(repoPath) {
  if (!repoPath) return false;
  return (
    repoPath === USER_SECRETS_DIR || repoPath.startsWith(`${USER_SECRETS_DIR}/`)
  );
}

/**
 * @param {string} projectRoot
 * @param {string} raw
 * @returns {string} Normalized repo-relative path, or sentinel when absolute path hits `.USER`.
 */
export function normalizeToRepoPath(projectRoot, raw) {
  if (typeof raw !== "string" || raw.trim() === "") return "";
  const normalized = raw.replace(/\\/g, "/");
  if (/\/\.USER(\/|$)/.test(normalized) && !normalized.includes("..")) {
    const marker = normalized.includes(`/${USER_SECRETS_DIR}/`)
      ? normalized.slice(normalized.indexOf(`/${USER_SECRETS_DIR}/`) + 1)
      : USER_SECRETS_DIR;
    return normalizeRepoPath(marker.startsWith(".") ? marker : `.${marker}`);
  }
  if (path.isAbsolute(normalized)) {
    let rel;
    try {
      rel = path.relative(projectRoot, normalized);
    } catch {
      return "";
    }
    if (rel.startsWith("..") || path.isAbsolute(rel)) {
      return /\/\.USER(\/|$)/.test(normalized) ? `${USER_SECRETS_DIR}/…` : "";
    }
    return normalizeRepoPath(rel.replace(/\\/g, "/"));
  }
  return normalizeRepoPath(normalized);
}

/**
 * @param {string} projectRoot
 * @param {string} command
 * @returns {boolean}
 */
export function shellCommandTouchesUserSecrets(projectRoot, command) {
  if (typeof command !== "string" || command.trim() === "") return false;
  if (/\.USER/.test(command)) return true;
  const absDir = path.join(projectRoot, USER_SECRETS_DIR).replace(/\\/g, "/");
  return command.includes(absDir);
}

/**
 * @param {string} projectRoot
 * @param {unknown} value
 * @returns {boolean}
 */
export function valueReferencesUserSecrets(projectRoot, value) {
  if (typeof value === "string") {
    const repoPath = normalizeToRepoPath(projectRoot, value);
    if (isUnderUserSecrets(repoPath)) return true;
    return shellCommandTouchesUserSecrets(projectRoot, value);
  }
  if (Array.isArray(value)) {
    return value.some((entry) =>
      valueReferencesUserSecrets(projectRoot, entry),
    );
  }
  if (value && typeof value === "object") {
    return Object.values(value).some((entry) =>
      valueReferencesUserSecrets(projectRoot, entry),
    );
  }
  return false;
}

export const DENY_AGENT_MESSAGE =
  "Access to `.USER/` is owner-only (local secrets, gitignored). Do not read, search, or run shell commands against that directory. Only the owner approves the test registry; agents may add new tests freely but must not touch approved ones.";

export const DENY_USER_MESSAGE =
  "Достъпът до `.USER/` е блокиран за агентите — локални тайни са само за собственика.";
