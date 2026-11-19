#!/usr/bin/env node
/**
 * Blocks agent tools from touching `.USER/` (reads, edits, search, shell, MCP paths).
 */

import {
  allowPreToolUse,
  denyPreToolUse,
  readStdinJson,
} from "./agent-lib.mjs";
import {
  DENY_AGENT_MESSAGE,
  DENY_USER_MESSAGE,
  isUnderUserSecrets,
  normalizeToRepoPath,
  shellCommandTouchesUserSecrets,
  valueReferencesUserSecrets,
} from "./agent-user-secrets-lib.mjs";

/** @param {string} mode */
function run(mode) {
  const projectRoot = process.cwd();
  const input = readStdinJson();

  if (mode === "beforeShellExecution") {
    const command =
      input.command ??
      input.tool_input?.command ??
      input.toolInput?.command ??
      "";
    if (shellCommandTouchesUserSecrets(projectRoot, String(command))) {
      denyPreToolUse(DENY_AGENT_MESSAGE, DENY_USER_MESSAGE);
    }
    allowPreToolUse();
    process.exit(0);
  }

  if (mode === "beforeReadFile") {
    const filePath =
      input.file_path ??
      input.filePath ??
      input.path ??
      input.tool_input?.path ??
      "";
    const repoPath = normalizeToRepoPath(projectRoot, String(filePath));
    if (isUnderUserSecrets(repoPath)) {
      denyPreToolUse(DENY_AGENT_MESSAGE, DENY_USER_MESSAGE);
    }
    allowPreToolUse();
    process.exit(0);
  }

  if (mode === "beforeMCPExecution") {
    const args = input.arguments ?? input.tool_input ?? input.toolInput ?? {};
    if (valueReferencesUserSecrets(projectRoot, args)) {
      denyPreToolUse(DENY_AGENT_MESSAGE, DENY_USER_MESSAGE);
    }
    allowPreToolUse();
    process.exit(0);
  }

  if (mode === "preToolUse") {
    const toolName = String(
      input.tool_name ?? input.toolName ?? input.tool ?? "",
    );
    const args = input.tool_input ?? input.toolInput ?? input.arguments ?? {};

    if (toolName === "Shell" || toolName === "shell") {
      const command = args.command ?? "";
      if (shellCommandTouchesUserSecrets(projectRoot, String(command))) {
        denyPreToolUse(DENY_AGENT_MESSAGE, DENY_USER_MESSAGE);
      }
    }

    const directPathKeys = [
      "path",
      "file_path",
      "filePath",
      "target",
      "file",
      "notebook_path",
      "target_directory",
    ];
    for (const key of directPathKeys) {
      const raw = args[key];
      if (typeof raw !== "string") continue;
      const repoPath = normalizeToRepoPath(projectRoot, raw);
      if (isUnderUserSecrets(repoPath)) {
        denyPreToolUse(DENY_AGENT_MESSAGE, DENY_USER_MESSAGE);
      }
    }

    for (const key of ["glob", "glob_pattern"]) {
      const raw = args[key];
      if (typeof raw === "string" && raw.includes(".USER")) {
        denyPreToolUse(DENY_AGENT_MESSAGE, DENY_USER_MESSAGE);
      }
    }

    if (
      toolName === "Grep" ||
      toolName === "grep" ||
      toolName === "Glob" ||
      toolName === "glob"
    ) {
      if (valueReferencesUserSecrets(projectRoot, args)) {
        denyPreToolUse(DENY_AGENT_MESSAGE, DENY_USER_MESSAGE);
      }
    }

    if (
      /mcp/i.test(toolName) ||
      toolName === "CallMcpTool" ||
      toolName === "CallDynamicTool"
    ) {
      const mcpArgs = args.arguments ?? args;
      if (valueReferencesUserSecrets(projectRoot, mcpArgs)) {
        denyPreToolUse(DENY_AGENT_MESSAGE, DENY_USER_MESSAGE);
      }
    }

    allowPreToolUse();
    process.exit(0);
  }

  denyPreToolUse(
    `agent-user-secrets-guard: unknown mode "${mode}".`,
    "Hook за `.USER/` не е конфигуриран правилно.",
  );
}

const mode = process.argv[2];
if (!mode) {
  denyPreToolUse(
    "agent-user-secrets-guard: missing mode argv.",
    "Hook за `.USER/` липсва режим.",
  );
}

try {
  run(mode);
} catch (error) {
  const detail = error instanceof Error ? error.message : String(error);
  denyPreToolUse(
    `agent-user-secrets-guard failed: ${detail}. Access blocked (fail closed).`,
    "Hook за `.USER/` се счупи — достъпът е блокиран.",
  );
}
