#!/usr/bin/env node
/**
 * sessionStart: short working rules for the chat. Product work is tracked in
 * GitHub Issues — there is no local task ledger.
 */

import { readStdinJson, WORKING_RULES } from "./agent-lib.mjs";
import { conversationId, updateSession } from "./agent-session.mjs";

const lines = [...WORKING_RULES];

try {
  // Tell the first-tool-call fallback (agent-readme-inject) that the rules were delivered.
  updateSession(process.cwd(), conversationId(readStdinJson()), (session) => {
    if (!session.sent.includes("rules")) session.sent.push("rules");
  });
} catch {
  /* state is optional here */
}

process.stdout.write(JSON.stringify({ additional_context: lines.join("\n") }));
