/**
 * @file Moves a completed task JSON from `.agent/tasks/active/` to `archive/`.
 */

import fs from "node:fs";
import path from "node:path";

const stem = process.argv[2];
if (typeof stem !== "string" || stem.trim() === "") {
  process.stderr.write(
    "agent-archive-task: usage: pnpm run agent:archive -- <task-stem>\n",
  );
  process.exit(1);
}

const safe = stem.trim().replace(/\.json$/u, "");
if (!/^[0-9]{3}-[a-z0-9-]+$/u.test(safe)) {
  process.stderr.write(
    "agent-archive-task: task stem must look like NNN-slug\n",
  );
  process.exit(1);
}

const active = path.join(".agent/tasks/active", `${safe}.json`);
const archiveDir = path.join(".agent/tasks/archive");
const destination = path.join(archiveDir, `${safe}.json`);

if (!fs.existsSync(active)) {
  process.stderr.write(`agent-archive-task: missing ${active}\n`);
  process.exit(1);
}

fs.mkdirSync(archiveDir, { recursive: true });
fs.renameSync(active, destination);
process.stderr.write(`agent-archive-task: archived ${safe}\n`);
