#!/usr/bin/env node
/**
 * postToolUse (Read|Grep|Write|...): inject the brief of the nearest folder
 * README once per conversation, right when the agent first touches the folder.
 *
 * Brief = text between `<!-- brief -->` and `<!-- /brief -->`; a README without
 * markers is injected whole only when it is short, otherwise a pointer is sent.
 * Never blocks: any error produces an empty response.
 */

import fs from "node:fs";
import path from "node:path";
import {
  findNearestReadme,
  readStdinJson,
  WORKING_RULES,
} from "./agent-lib.mjs";
import {
  conversationId,
  readSession,
  updateSession,
} from "./agent-session.mjs";

const MAX_BRIEF_LINES = 15;
const WHOLE_FILE_MAX_LINES = 20;
const MAX_INJECTIONS_PER_CALL = 2;

const SKIP_PREFIXES = [
  "node_modules/",
  ".next/",
  ".git/",
  ".agent/",
  ".agents/",
  ".cursor/",
  ".tmp/",
  ".artefacts/",
  ".scratch/",
  ".USER/",
  "public/",
  "coverage/",
];

const PATH_KEYS = [
  "path",
  "file_path",
  "filePath",
  "target_file",
  "target_directory",
  "notebook_path",
  "target",
  "file",
  "directory",
];

/**
 * @param {unknown} input hook payload
 * @returns {string[]}
 */
function extractPaths(input) {
  if (typeof input !== "object" || input === null) return [];
  const args = input.tool_input ?? input.toolInput ?? {};
  if (typeof args !== "object" || args === null) return [];
  return PATH_KEYS.map((key) => args[key]).filter(
    (value) => typeof value === "string" && value.trim() !== "",
  );
}

/**
 * @param {string} projectRoot
 * @param {string} raw absolute or repo-relative path
 * @returns {string | null} repo-relative POSIX directory, or null when out of scope
 */
function toRepoDir(projectRoot, raw) {
  const abs = path.resolve(projectRoot, raw);
  const rel = path.relative(projectRoot, abs);
  if (rel === "" || rel.startsWith("..") || path.isAbsolute(rel)) return null;
  const posix = rel.split(path.sep).join("/");
  if (SKIP_PREFIXES.some((prefix) => `${posix}/`.startsWith(prefix))) {
    return null;
  }
  /** @type {boolean} */
  let isDir;
  try {
    isDir = fs.statSync(abs).isDirectory();
  } catch {
    isDir = false;
  }
  const dir = isDir ? posix : path.posix.dirname(posix);
  return dir === "." ? null : dir;
}

/**
 * @param {string} text README source
 * @param {string} readmePath repo-relative README path
 * @returns {string}
 */
function buildBrief(text, readmePath) {
  const marked = text.match(
    /<!--\s*brief\s*-->([\s\S]*?)<!--\s*\/brief\s*-->/i,
  );
  if (marked) {
    return clipLines(marked[1].trim(), MAX_BRIEF_LINES);
  }
  const lines = text.trim().split("\n");
  if (lines.length <= WHOLE_FILE_MAX_LINES) return text.trim();
  return `README.md in this folder is ${String(lines.length)} lines and has no brief block: read its top before editing (${readmePath}).`;
}

/**
 * @param {string} text
 * @param {number} max
 */
function clipLines(text, max) {
  const lines = text.split("\n");
  return lines.length <= max ? text : lines.slice(0, max).join("\n");
}

function main() {
  const input = readStdinJson();
  const projectRoot = process.cwd();
  const id = conversationId(input);

  const session = readSession(projectRoot, id);
  const seen = new Set(session.readmes);
  // Fallback: sessionStart did not reach this chat, so deliver the rules once here.
  const needsRules = !session.sent.includes("rules");
  const fresh = [];
  const blocks = [];
  for (const raw of extractPaths(input)) {
    if (blocks.length >= MAX_INJECTIONS_PER_CALL) break;
    const relDir = toRepoDir(projectRoot, raw);
    if (!relDir) continue;
    const readme = findNearestReadme(projectRoot, relDir);
    if (!readme || seen.has(readme)) continue;

    seen.add(readme);
    fresh.push(readme);
    if (path.basename(raw).toLowerCase() === "readme.md") continue;

    const text = fs.readFileSync(path.join(projectRoot, readme), "utf8");
    blocks.push(
      `Folder brief (${readme}, shown once per chat):\n${buildBrief(text, readme)}`,
    );
  }

  if (fresh.length > 0 || needsRules) {
    updateSession(projectRoot, id, (state) => {
      state.readmes.push(...fresh);
      if (needsRules && !state.sent.includes("rules")) state.sent.push("rules");
    });
  }

  const parts = needsRules ? [WORKING_RULES.join("\n"), ...blocks] : blocks;
  process.stdout.write(
    JSON.stringify(
      parts.length > 0 ? { additional_context: parts.join("\n\n") } : {},
    ),
  );
}

try {
  main();
} catch {
  process.stdout.write("{}");
}
process.exit(0);
