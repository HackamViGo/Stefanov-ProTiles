#!/usr/bin/env node
/**
 * subagentStop: attribute the subagent's edits to the parent conversation,
 * so stop-time validation and the README reminder also cover subagent work.
 *
 * Sources, in order: `modified_files` of the payload, the `edited` / `touched`
 * lists of the subagent's own session, then files that git reports as changed
 * and whose mtime falls inside the subagent's run (`duration_ms`). The last one
 * exists because Write calls made inside a subagent do not always reach the
 * track-edits hook.
 *
 * The raw payload keys are kept in `.cursor/hook-state/subagent-last.json` (overwritten
 * each time) so the real payload shape can be checked after a live run.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { readStdinJson } from "./agent-lib.mjs";
import { recordAgentEditedPath } from "./agent-edited-files.mjs";
import { conversationId, readSession } from "./agent-session.mjs";

const PARENT_KEYS = ["parent_conversation_id", "parentConversationId"];
const CHILD_KEYS = ["child_conversation_id", "subagent_id", "subagentId"];

/**
 * @param {Record<string, unknown>} input
 * @param {string[]} keys
 * @returns {string[]}
 */
function stringValues(input, keys) {
  return keys
    .map((key) => input[key])
    .filter((value) => typeof value === "string" && value !== "");
}

/**
 * Changed or new files (git) touched during the last `windowMs`.
 *
 * @param {string} projectRoot
 * @param {number} windowMs
 * @returns {string[]}
 */
function recentlyChangedFiles(projectRoot, windowMs) {
  const result = spawnSync(
    "git",
    ["status", "--porcelain", "--untracked-files=all"],
    {
      cwd: projectRoot,
      encoding: "utf8",
    },
  );
  if (result.status !== 0) return [];
  const since = Date.now() - windowMs - 5000;
  return result.stdout
    .split("\n")
    .filter(
      (line) =>
        line.length > 3 && !line.startsWith(" D") && !line.startsWith("D "),
    )
    .map((line) => line.slice(3).split(" -> ").pop().replace(/^"|"$/g, ""))
    .filter((file) => {
      try {
        return fs.statSync(path.join(projectRoot, file)).mtimeMs >= since;
      } catch {
        return false;
      }
    });
}

try {
  const input = readStdinJson();
  const projectRoot = process.cwd();
  const [parentId = conversationId(input)] = stringValues(input, PARENT_KEYS);
  const childIds = stringValues(input, CHILD_KEYS).filter(
    (c) => c !== parentId && !c.includes("\n"),
  );

  const paths = new Set(
    (Array.isArray(input.modified_files) ? input.modified_files : []).filter(
      (entry) => typeof entry === "string" && entry.trim() !== "",
    ),
  );
  if (paths.size === 0) {
    for (const childId of childIds) {
      const child = readSession(projectRoot, childId);
      for (const entry of [...child.edited, ...child.touched]) paths.add(entry);
    }
  }
  if (paths.size === 0 && typeof input.duration_ms === "number") {
    for (const entry of recentlyChangedFiles(projectRoot, input.duration_ms)) {
      paths.add(entry);
    }
  }
  for (const entry of paths)
    recordAgentEditedPath(projectRoot, parentId, entry);

  try {
    const dir = path.join(projectRoot, ".cursor/hook-state");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, "subagent-last.json"),
      JSON.stringify(
        {
          keys: Object.keys(input),
          parentId,
          childIds,
          attributed: [...paths],
        },
        null,
        2,
      ),
      "utf8",
    );
  } catch {
    /* diagnostics only */
  }
} catch {
  /* never block on hook errors */
}

process.stdout.write("{}");
process.exit(0);
