#!/usr/bin/env node
/**
 * stop: soft follow-up when active task or lock files remain.
 */

import fs from "node:fs";
import path from "node:path";
import {
  ACTIVE_DIR,
  LOCK_DIR,
  getSingleActiveStem,
  listLockStems,
  readStdinJson,
} from "./agent-lib.mjs";

readStdinJson();

const projectRoot = process.cwd();
const activeDir = path.join(projectRoot, ACTIVE_DIR);
const lockStems = listLockStems(projectRoot);
const activeStem = getSingleActiveStem(projectRoot);

let activeCount = 0;
if (fs.existsSync(activeDir)) {
  activeCount = fs
    .readdirSync(activeDir)
    .filter((name) => name.endsWith(".json")).length;
}

if (activeCount === 0 && lockStems.length === 0) {
  process.stdout.write("{}");
  process.exit(0);
}

const parts = [];
if (activeCount > 0) {
  parts.push(
    `You still have ${String(activeCount)} task file(s) in .agent/tasks/active/.`,
  );
}
if (lockStems.length > 0) {
  parts.push(
    `Lock files still present: ${lockStems.map((s) => `lock/${s}.json`).join(", ")}.`,
  );
}

parts.push(
  "If this task is done: set git_hash and status on the task JSON, delete your lock file, move active → archive, update tasks/index.json (see .agent/README.md).",
);

if (activeStem) {
  parts.push(`Expected cleanup for stem \`${activeStem}\`.`);
}

process.stdout.write(
  JSON.stringify({
    followup_message: parts.join(" "),
  }),
);
