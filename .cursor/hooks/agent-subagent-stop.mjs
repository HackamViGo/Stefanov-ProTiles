#!/usr/bin/env node
/**
 * subagentStop: record modified_files for stop-time validation mapping.
 */

import { readStdinJson } from "./agent-lib.mjs";
import { recordAgentEditedPath } from "./agent-edited-files.mjs";

const input = readStdinJson();
const projectRoot = process.cwd();

const modified = Array.isArray(input.modified_files)
  ? input.modified_files
  : [];

for (const entry of modified) {
  if (typeof entry === "string" && entry.trim() !== "") {
    recordAgentEditedPath(projectRoot, entry);
  }
}

process.stdout.write("{}");
process.exit(0);
