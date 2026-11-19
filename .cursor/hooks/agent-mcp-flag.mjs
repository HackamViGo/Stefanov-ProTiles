#!/usr/bin/env node
/**
 * postToolUse (MCP:search_knowledge | MCP:save_learning | MCP:update_learning):
 * remember in this chat's state that knowledge-memory was used, so the stop
 * reminder fires only when it should. Never blocks; no output to the agent.
 */

import { readStdinJson } from "./agent-lib.mjs";
import { conversationId, updateSession } from "./agent-session.mjs";

/** @param {unknown} output */
function asText(output) {
  if (typeof output === "string") return output;
  try {
    return JSON.stringify(output ?? "");
  } catch {
    return "";
  }
}

try {
  const input = readStdinJson();
  const tool = [input.tool_name, input.toolName]
    .filter((v) => typeof v === "string")
    .join(" ");
  const output = asText(input.tool_output);
  const failed = /status\\*"\s*:\s*\\*"ERROR/i.test(output);

  const isSearch = tool.includes("search_knowledge");
  const isSave =
    tool.includes("save_learning") || tool.includes("update_learning");

  if ((isSearch || isSave) && !failed) {
    updateSession(process.cwd(), conversationId(input), (session) => {
      if (isSave) session.saved = true;
      if (isSearch) {
        session.searched = true;
        if (/entries\\*"\s*:\s*\[\s*\]/.test(output)) session.searchHit = false;
        else if (/entries/.test(output)) session.searchHit = true;
        else session.searchHit = null;
      }
    });
  }
} catch {
  /* never block on hook errors */
}

process.stdout.write("{}");
process.exit(0);
