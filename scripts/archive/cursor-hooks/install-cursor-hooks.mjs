#!/usr/bin/env node
/* Copies tracked hook sources into .cursor/hooks/ and merges hooks.json. */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const repoRoot = process.cwd();
const srcDir = path.join(repoRoot, "scripts/cursor-hooks");
const destDir = path.join(repoRoot, ".cursor/hooks");

const COPY_FILES = [
  "ship-guard-lib.mjs",
  "ship-git-guard.mjs",
  "agent-safeguard-paths.mjs",
  "agent-safeguard-guard.mjs",
  "agent-stop-decision.mjs",
  "agent-stop.mjs",
];

const WRAPPERS = [
  ["ship-git-guard.sh", "ship-git-guard.mjs"],
  ["agent-safeguard-guard.sh", "agent-safeguard-guard.mjs"],
  ["agent-stop.sh", "agent-stop.mjs"],
];

fs.mkdirSync(destDir, { recursive: true });

for (const name of COPY_FILES) {
  fs.copyFileSync(path.join(srcDir, name), path.join(destDir, name));
}

for (const [shName, mjsName] of WRAPPERS) {
  const body = `#!/usr/bin/env bash
set -euo pipefail
exec node "$(dirname "$0")/${mjsName}"
`;
  const shPath = path.join(destDir, shName);
  fs.writeFileSync(shPath, body, { mode: 0o755 });
  fs.chmodSync(shPath, 0o755);
}

const agentOff = fs.existsSync(
  path.join(repoRoot, ".cursor/.hooks-owner-disabled"),
);
const merge = spawnSync(
  process.execPath,
  [
    path.join(srcDir, "merge-cursor-hooks.mjs"),
    ...(agentOff ? ["--agent-off"] : []),
  ],
  { cwd: repoRoot, stdio: "inherit" },
);
if (merge.status !== 0) {
  process.exit(merge.status ?? 1);
}

process.stderr.write("install-cursor-hooks: OK\n");
