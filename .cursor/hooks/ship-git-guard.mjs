#!/usr/bin/env node
/* Cursor beforeShellExecution — always-on ship/git/deploy guard. */

import fs from "node:fs";
import { findShipViolation } from "./ship-guard-lib.mjs";

function readStdinJson() {
  const raw = fs.readFileSync(0, "utf8");
  if (raw.trim() === "") return {};
  return JSON.parse(raw);
}

function deny(agentMessage, userMessage) {
  process.stdout.write(
    JSON.stringify({
      permission: "deny",
      agent_message: agentMessage,
      user_message: userMessage,
    }),
  );
  process.exit(2);
}

function allow() {
  process.stdout.write(JSON.stringify({ permission: "allow" }));
  process.exit(0);
}

try {
  const input = readStdinJson();
  const command =
    input.command ??
    input.tool_input?.command ??
    input.toolInput?.command ??
    "";
  const violation = findShipViolation(String(command));
  if (violation) {
    deny(violation.agentMessage, violation.userMessage);
  }
  allow();
} catch (error) {
  const detail = error instanceof Error ? error.message : String(error);
  deny(
    `СПРИ. Ship guard crash: ${detail}. Чакай owner преди shell.`,
    "Ship git guard error — командата е блокирана.",
  );
}
