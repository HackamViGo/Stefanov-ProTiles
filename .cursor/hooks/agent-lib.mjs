/**
 * Shared helpers for agent hooks: paths, stdin, active-task listing.
 */

import fs from "node:fs";
import path from "node:path";

export const ACTIVE_DIR = ".agent/tasks/active";

/** Short rules shown once per chat (sessionStart, or the first tool call when sessionStart stays silent). */
export const WORKING_RULES = [
  "## Working rules",
  "- Bug or unexpected error: `search_knowledge` first (domain UI|Logic|Data and/or page tag). Hit fits → apply, run evidence checks, bump confidence if no content change. No hit → fix, then `save_learning` (new memory = experimental). Same issue already stored → `update_learning` (always experimental). Protocol: `.cursor/rules/memory.mdc`.",
  "- Folder brief injects on first touch. After a fix: nearest README `Incident:` / `Trap:` line `symptom → fix (kb:<id>)`. If the Trap already existed without kb, memory + kb is mandatory.",
  "- Tasks live in `.agent/tasks/active/NNN-slug.json` (list the paths you change in `files`). When done: set status and git_hash, move it to `archive/`.",
  "- Page tags: home, services, projects, about-us, price-list, contacts, privacy-policy, calculator. Say “memory”, not “save_learning” in prose.",
];

export function normalizeRepoPath(raw) {
  if (typeof raw !== "string" || raw.trim() === "") return "";
  return raw.replace(/\\/g, "/").replace(/^\.\//, "");
}

/**
 * Repo-relative POSIX path for an absolute or relative input; "" when outside the repo.
 *
 * @param {string} projectRoot
 * @param {string} raw
 */
export function toRepoPath(projectRoot, raw) {
  const normalized = normalizeRepoPath(raw);
  if (normalized === "") return "";
  if (!path.isAbsolute(normalized)) return normalized;
  const relative = path.relative(path.resolve(projectRoot), normalized);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return "";
  return normalizeRepoPath(relative);
}

/**
 * Nearest README.md walking up from a repo-relative directory; the repo-root README is excluded.
 *
 * @param {string} projectRoot
 * @param {string} relDir
 * @returns {string | null} repo-relative README path
 */
export function findNearestReadme(projectRoot, relDir) {
  let dir = relDir;
  while (dir && dir !== ".") {
    const candidate = path.posix.join(dir, "README.md");
    if (fs.existsSync(path.join(projectRoot, candidate))) return candidate;
    dir = path.posix.dirname(dir);
  }
  return null;
}

/**
 * Tasks in .agent/tasks/active/ (tolerates unreadable files).
 *
 * @param {string} projectRoot
 * @returns {{ stem: string; status: string; goal: string; files: string[] }[]}
 */
export function listActiveTasks(projectRoot) {
  const dir = path.join(projectRoot, ACTIVE_DIR);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => {
      let task = {};
      try {
        task = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
      } catch {
        /* keep empty record */
      }
      return {
        stem: name.slice(0, -5),
        status: typeof task.status === "string" ? task.status : "",
        goal: typeof task.goal === "string" ? task.goal : "",
        files: Array.isArray(task.files)
          ? task.files.map(normalizeRepoPath).filter(Boolean)
          : [],
      };
    });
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
