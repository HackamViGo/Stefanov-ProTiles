#!/usr/bin/env node
/**
 * sessionStart: soft reminder about .agent task workflow and current locks.
 */

import {
  getSingleActiveStem,
  listLockStems,
  loadLockOwners,
  readStdinJson,
} from "./agent-lib.mjs";

readStdinJson();

const projectRoot = process.cwd();
const lockStems = listLockStems(projectRoot);
const activeStem = getSingleActiveStem(projectRoot);
const owners = loadLockOwners(projectRoot);
const lockedPaths = [...owners.keys()].sort();

const lines = [
  "## .agent task workflow (soft reminders)",
  "Before editing the repo: read `.agent/README.md`.",
  "Start: `tasks/active/{NNN}-{slug}.json` + `tasks/lock/{NNN}-{slug}.json` + update `tasks/index.json`.",
  "Finish: delete your lock file, move task to `archive/`, update `index.json`.",
  "",
];

if (lockStems.length === 0) {
  lines.push(
    "**Locks:** none in `.agent/tasks/lock/` (no paths blocked by hooks).",
  );
} else {
  lines.push(
    `**Locks:** ${String(lockStems.length)} file(s) in \`.agent/tasks/lock/\`: ${lockStems.join(", ")}.`,
  );
  if (lockedPaths.length > 0) {
    lines.push(
      "Do not edit these paths unless they are in YOUR lock and you have the matching active task:",
    );
    for (const p of lockedPaths.slice(0, 40)) {
      const stems = owners.get(p)?.join(", ") ?? "";
      lines.push(`- ${p} (lock: ${stems})`);
    }
    if (lockedPaths.length > 40) {
      lines.push(`- … and ${String(lockedPaths.length - 40)} more`);
    }
  }
  lines.push(
    "Hook **denies** Write/StrReplace on locked paths owned by another task.",
  );
}

if (activeStem) {
  lines.push(
    `**Active task stem (this workspace):** ${activeStem} — you may edit paths listed only in \`lock/${activeStem}.json\`.`,
  );
} else {
  lines.push(
    "**Active task:** none or multiple files in `tasks/active/` — create exactly one active task + lock before editing, or only edit paths not in any lock.",
  );
}

const context = lines.join("\n");

process.stdout.write(
  JSON.stringify({
    additional_context: context,
  }),
);
