#!/usr/bin/env node
/**
 * preToolUse: deny edits to paths listed in another task's lock file.
 * Allows edits under .agent/ and paths locked only by the sole active task stem.
 */

import path from "node:path";
import {
  allowPreToolUse,
  denyPreToolUse,
  extractEditPath,
  getSingleActiveStem,
  isAgentMetaPath,
  loadLockOwners,
  readStdinJson,
} from "./agent-lib.mjs";

const projectRoot = process.cwd();
const input = readStdinJson();
const editPath = extractEditPath(input);

if (!editPath || isAgentMetaPath(editPath)) {
  allowPreToolUse();
  process.exit(0);
}

const ownersByPath = loadLockOwners(projectRoot);
const owners = ownersByPath.get(editPath);
if (!owners || owners.length === 0) {
  allowPreToolUse();
  process.exit(0);
}

const ownStem = getSingleActiveStem(projectRoot);
const uniqueOwners = [...new Set(owners)];

if (uniqueOwners.length > 1) {
  denyPreToolUse(
    `Cannot edit ${editPath}: it appears in multiple lock files (${uniqueOwners.join(", ")}). Resolve lock overlap first.`,
    `Файлът е заключен от няколко задачи — виж .agent/tasks/lock/.`,
  );
}

const ownerStem = uniqueOwners[0];
if (ownStem && ownerStem === ownStem) {
  allowPreToolUse();
  process.exit(0);
}

denyPreToolUse(
  `Do not edit ${editPath}. It is locked by task "${ownerStem}" (.agent/tasks/lock/${ownerStem}.json). Read .agent/README.md.`,
  `Редакцията е блокирана: файлът е в lock/${ownerStem}.json.`,
);
