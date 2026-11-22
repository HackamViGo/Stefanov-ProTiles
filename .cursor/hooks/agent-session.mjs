/**
 * One state file for all agent hooks, keyed by conversation_id.
 * Parallel chats never see each other's edits, failures or reminders.
 *
 * Shape per conversation:
 *   readmes   README briefs already injected
 *   edited    paths edited since the last green tier-1 gate
 *   touched   every path edited in this chat (README targets for the reminder)
 *   failures  pending failed package.json scripts / gates
 *   failed    sticky: at least one failure happened in this chat
 *   searched / searchHit / saved   knowledge-memory usage flags
 *   sent      reminder keys already delivered (each is sent once per chat)
 */

import fs from "node:fs";
import path from "node:path";

import { HOOK_STATE_DIR } from "./agent-lib.mjs";

export const SESSION_FILE = `${HOOK_STATE_DIR}/session.json`;
const MAX_CONVERSATIONS = 8;
const MAX_TOUCHED = 40;

/**
 * @param {unknown} input hook payload
 * @returns {string}
 */
export function conversationId(input) {
  const id =
    typeof input === "object" && input !== null ? input.conversation_id : null;
  return typeof id === "string" && id !== "" ? id : "unknown";
}

function freshSession() {
  return {
    at: "",
    readmes: [],
    edited: [],
    touched: [],
    failures: {},
    failed: false,
    searched: false,
    searchHit: null,
    saved: false,
    sent: [],
  };
}

/** @param {string} projectRoot */
function readAll(projectRoot) {
  try {
    const parsed = JSON.parse(
      fs.readFileSync(path.join(projectRoot, SESSION_FILE), "utf8"),
    );
    if (parsed && typeof parsed.conversations === "object") return parsed;
  } catch {
    /* fresh state */
  }
  return { conversations: {} };
}

/**
 * @param {string} projectRoot
 * @param {{ conversations: Record<string, { at?: string }> }} all
 */
function writeAll(projectRoot, all) {
  const newest = Object.entries(all.conversations)
    .sort((a, b) => String(b[1].at ?? "").localeCompare(String(a[1].at ?? "")))
    .slice(0, MAX_CONVERSATIONS);
  const file = path.join(projectRoot, SESSION_FILE);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${String(process.pid)}.tmp`;
  fs.writeFileSync(
    tmp,
    JSON.stringify({ conversations: Object.fromEntries(newest) }, null, 2),
    "utf8",
  );
  fs.renameSync(tmp, file);
}

/**
 * @param {string} projectRoot
 * @param {string} id conversation id
 */
export function readSession(projectRoot, id) {
  return {
    ...freshSession(),
    ...(readAll(projectRoot).conversations[id] ?? {}),
  };
}

/**
 * Read-modify-write of one conversation's state.
 *
 * @param {string} projectRoot
 * @param {string} id conversation id
 * @param {(session: ReturnType<typeof freshSession>) => void} mutate
 */
export function updateSession(projectRoot, id, mutate) {
  const all = readAll(projectRoot);
  const session = { ...freshSession(), ...(all.conversations[id] ?? {}) };
  mutate(session);
  session.touched = session.touched.slice(-MAX_TOUCHED);
  session.at = new Date().toISOString();
  all.conversations[id] = session;
  writeAll(projectRoot, all);
  return session;
}
