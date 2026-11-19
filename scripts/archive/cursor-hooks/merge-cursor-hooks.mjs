#!/usr/bin/env node
/* Merges ship hooks + optional agent hooks into .cursor/hooks.json. */

import fs from "node:fs";
import path from "node:path";

const repoRoot = process.cwd();
const hookDir = path.join(repoRoot, "scripts/archive/cursor-hooks");
const shipPath = path.join(hookDir, "hooks.ship.json");
const agentPath = path.join(
  hookDir,
  process.argv.includes("--baseline-agent")
    ? "hooks.agent.json"
    : "hooks.agent.full.json",
);
const agentOff = process.argv.includes("--agent-off");
const outPath = path.join(repoRoot, ".cursor/hooks.json");

function mergeHookMaps(a, b) {
  const merged = {};
  for (const source of [a, b]) {
    const hooks = source.hooks;
    if (typeof hooks !== "object" || hooks === null) continue;
    for (const [event, list] of Object.entries(hooks)) {
      if (!Array.isArray(list)) continue;
      const existing = merged[event] ?? [];
      merged[event] = [...existing, ...list];
    }
  }
  return { version: 1, hooks: merged };
}

const ship = JSON.parse(fs.readFileSync(shipPath, "utf8"));
const agent = agentOff
  ? { version: 1, hooks: {} }
  : JSON.parse(fs.readFileSync(agentPath, "utf8"));

const combined = mergeHookMaps(ship, agent);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(combined, null, 2)}\n`, "utf8");
process.stderr.write(
  agentOff
    ? "merge-cursor-hooks: ship-only (agent hooks off)\n"
    : "merge-cursor-hooks: ship + agent\n",
);
