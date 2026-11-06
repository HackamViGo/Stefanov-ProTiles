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

try {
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

  const activeTaskStem = getSingleActiveStem(projectRoot);
  const uniqueOwners = [...new Set(owners)];

  if (uniqueOwners.length > 1) {
    denyPreToolUse(
      `Cannot edit ${editPath}: it appears in multiple lock files (${uniqueOwners.join(", ")}). Resolve lock overlap first.`,
      `Файлът е заключен от няколко задачи — виж .agent/tasks/lock/.`,
    );
  }

  const lockOwnerStem = uniqueOwners[0];
  if (activeTaskStem && lockOwnerStem === activeTaskStem) {
    allowPreToolUse();
    process.exit(0);
  }

  denyPreToolUse(
    `Do not edit ${editPath}. It is locked by task "${lockOwnerStem}" (.agent/tasks/lock/${lockOwnerStem}.json). Read .agent/README.md.`,
    `Редакцията е блокирана: файлът е в lock/${lockOwnerStem}.json.`,
  );
} catch (error) {
  const detail = error instanceof Error ? error.message : String(error);
  denyPreToolUse(
    `preToolUse lock hook failed: ${detail}. Edits are blocked until the hook runs successfully.`,
    "Hook за lock не успя — редакцията е блокирана.",
  );
}
