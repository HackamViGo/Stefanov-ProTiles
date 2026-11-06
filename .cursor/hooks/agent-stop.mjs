#!/usr/bin/env node
/**
 * stop: one soft follow-up per stale active/lock state (no repeat loops).
 * Silent while task status is in_progress with a matching lock.
 */

import fs from "node:fs";
import path from "node:path";
import {
  ACTIVE_DIR,
  STOP_FOLLOWUP_COMMIT_DISCLAIMER,
  clearStopReminderIfIdle,
  getSingleActiveStem,
  listLockStems,
  readStdinJson,
  stopReminderStateKey,
  tryClaimStopReminderSend,
} from "./agent-lib.mjs";
import { formatPackageScriptFailureStopMessage } from "./agent-package-scripts.mjs";
import { runStopValidationsForEditedFiles } from "./agent-edited-files.mjs";

readStdinJson();

const projectRoot = process.cwd();
clearStopReminderIfIdle(projectRoot);

const validationMessage = runStopValidationsForEditedFiles(projectRoot);
if (validationMessage) {
  process.stdout.write(
    JSON.stringify({
      followup_message: validationMessage,
    }),
  );
  process.exit(0);
}

const scriptFailureMessage = formatPackageScriptFailureStopMessage(projectRoot);
if (scriptFailureMessage) {
  process.stdout.write(
    JSON.stringify({
      followup_message: scriptFailureMessage,
    }),
  );
  process.exit(0);
}

const activeDir = path.join(projectRoot, ACTIVE_DIR);
const lockStems = listLockStems(projectRoot);
const activeStem = getSingleActiveStem(projectRoot);

const activeFiles = fs.existsSync(activeDir)
  ? fs.readdirSync(activeDir).filter((name) => name.endsWith(".json"))
  : [];

/** Statuses that mean work is still ongoing — do not nag. */
const IN_FLIGHT = new Set(["queued", "open", "in_progress", "blocked"]);

/**
 * @param {string} fileName
 * @returns {string | null}
 */
function readTaskStatus(fileName) {
  try {
    const raw = fs.readFileSync(path.join(activeDir, fileName), "utf8");
    const parsed = JSON.parse(raw);
    return typeof parsed.status === "string" ? parsed.status : null;
  } catch {
    return null;
  }
}

const allInFlight =
  activeFiles.length > 0 &&
  activeFiles.every((name) => {
    const status = readTaskStatus(name);
    return status !== null && IN_FLIGHT.has(status);
  });

const lockMatchesActive =
  lockStems.length === 0 ||
  (activeStem !== null &&
    lockStems.length === 1 &&
    lockStems[0] === activeStem);

if (allInFlight && lockMatchesActive && activeFiles.length > 0) {
  process.stdout.write("{}");
  process.exit(0);
}

if (activeFiles.length === 0 && lockStems.length === 0) {
  process.stdout.write("{}");
  process.exit(0);
}

const stateKey = stopReminderStateKey(activeFiles, lockStems);
if (!tryClaimStopReminderSend(projectRoot, stateKey)) {
  process.stdout.write("{}");
  process.exit(0);
}

const parts = [];
if (activeFiles.length > 0) {
  parts.push(
    `You still have ${String(activeFiles.length)} task file(s) in .agent/tasks/active/.`,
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

parts.push(STOP_FOLLOWUP_COMMIT_DISCLAIMER);

// Cursor expects hook stdout then a clean exit; exit(0) matches other hooks here and
// avoids relying on implicit Node exit code when the event loop is empty.
process.stdout.write(
  JSON.stringify({
    followup_message: parts.join(" "),
  }),
);
process.exit(0);
