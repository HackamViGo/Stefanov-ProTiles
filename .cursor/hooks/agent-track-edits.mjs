#!/usr/bin/env node
/**
 * afterFileEdit + postToolUse (Write/…): record repo paths the agent changed.
 */

import { extractEditPath, readStdinJson } from "./agent-lib.mjs";
import { recordAgentEditedPath } from "./agent-edited-files.mjs";

const input = readStdinJson();
const projectRoot = process.cwd();
const event =
  typeof input.hook_event_name === "string" ? input.hook_event_name : "";

let repoPath = "";

if (event === "afterFileEdit") {
  const filePath =
    typeof input.file_path === "string"
      ? input.file_path
      : typeof input.filePath === "string"
        ? input.filePath
        : "";
  repoPath = filePath;
} else if (event === "postToolUse") {
  repoPath = extractEditPath(input);
}

if (repoPath) {
  recordAgentEditedPath(projectRoot, repoPath);
}

process.stdout.write("{}");
process.exit(0);
