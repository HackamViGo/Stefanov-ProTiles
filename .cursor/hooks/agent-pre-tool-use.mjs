#!/usr/bin/env node
/**
 * preToolUse: deny edits to paths listed in another task's lock file.
 * Allows edits under .agent/ and paths locked only by the sole active task stem.
 * Runs for all tools (no matcher in hooks.json); non-edit tools exit early when no path is extracted.
 *
 * Control flow: deny never runs after allow in the same invocation — `evaluateEditLock` only
 * returns decisions; `finishDeny` calls `denyPreToolUse` which `process.exit(2)` (see agent-lib).
 * The try/catch path only calls `finishDeny`, so there is no unreachable code after deny.
 */

import {
  allowPreToolUse,
  denyPreToolUse,
  extractEditPath,
  getSingleActiveStem,
  isAgentMetaPath,
  loadLockOwners,
  readStdinJson,
} from "./agent-lib.mjs";

/**
 * @param {string} projectRoot
 * @param {string} editPath
 * @returns {{ allow: true } | { allow: false; agentMessage: string; userMessage: string }}
 */
function evaluateEditLock(projectRoot, editPath) {
  const ownersByPath = loadLockOwners(projectRoot);
  const owners = ownersByPath.get(editPath);
  if (!owners || owners.length === 0) {
    return { allow: true };
  }

  const activeTaskStem = getSingleActiveStem(projectRoot);
  const uniqueOwners = [...new Set(owners)];

  if (uniqueOwners.length > 1) {
    return {
      allow: false,
      agentMessage: `Cannot edit ${editPath}: it appears in multiple lock files (${uniqueOwners.join(", ")}). Resolve lock overlap first.`,
      userMessage: `Файлът е заключен от няколко задачи — виж .agent/tasks/lock/.`,
    };
  }

  const lockOwnerStem = uniqueOwners[0];
  if (activeTaskStem && lockOwnerStem === activeTaskStem) {
    return { allow: true };
  }

  return {
    allow: false,
    agentMessage: `Do not edit ${editPath}. It is locked by task "${lockOwnerStem}" (.agent/tasks/lock/${lockOwnerStem}.json). Read .agent/README.md.`,
    userMessage: `Редакцията е блокирана: файлът е в lock/${lockOwnerStem}.json.`,
  };
}

function finishAllow() {
  allowPreToolUse();
  process.exit(0);
}

/**
 * Wraps deny so the type checker sees termination (actual exit is inside denyPreToolUse).
 *
 * @param {string} agentMessage
 * @param {string} [userMessage]
 * @returns {never}
 */
function finishDeny(agentMessage, userMessage) {
  denyPreToolUse(agentMessage, userMessage);
}

try {
  const projectRoot = process.cwd();
  const input = readStdinJson();
  const editPath = extractEditPath(input);

  if (!editPath || isAgentMetaPath(editPath)) {
    finishAllow();
  }

  const decision = evaluateEditLock(projectRoot, editPath);
  if (decision.allow) {
    finishAllow();
  }

  finishDeny(decision.agentMessage, decision.userMessage);
} catch (error) {
  const detail = error instanceof Error ? error.message : String(error);
  finishDeny(
    `preToolUse lock hook failed: ${detail}. Edits are blocked until the hook runs successfully.`,
    "Hook за lock не успя — редакцията е блокирана.",
  );
}
