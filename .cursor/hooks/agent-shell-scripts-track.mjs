#!/usr/bin/env node
/**
 * postToolUse / postToolUseFailure (Shell): track package.json script outcomes.
 */

import { readStdinJson } from "./agent-lib.mjs";
import { conversationId } from "./agent-session.mjs";
import {
  clearPackageScriptFailures,
  extractInvokedPackageScripts,
  loadPackageScriptNames,
  parseShellExitCode,
  recordPackageScriptFailures,
  shellOutputText,
  tailText,
} from "./agent-package-scripts.mjs";

const input = readStdinJson();
const projectRoot = process.cwd();
const id = conversationId(input);
const event =
  typeof input.hook_event_name === "string" ? input.hook_event_name : "";

const toolInput =
  typeof input.tool_input === "object" && input.tool_input !== null
    ? input.tool_input
    : {};
const command = typeof toolInput.command === "string" ? toolInput.command : "";

const scriptNames = loadPackageScriptNames(projectRoot);
const invoked = extractInvokedPackageScripts(command, scriptNames);

if (invoked.length === 0) {
  process.stdout.write("{}");
  process.exit(0);
}

if (event === "postToolUse") {
  const exitCode = parseShellExitCode(input.tool_output, input);
  const stdout = shellOutputText(input.tool_output);

  if (exitCode === 0) {
    clearPackageScriptFailures(projectRoot, id, invoked);
    process.stdout.write("{}");
    process.exit(0);
  }

  if (exitCode !== null && exitCode !== 0) {
    recordPackageScriptFailures(
      projectRoot,
      id,
      command,
      invoked,
      exitCode,
      tailText(stdout),
    );
    const scriptList = invoked.map((n) => `\`${n}\``).join(", ");
    process.stdout.write(
      JSON.stringify({
        additional_context: [
          `package.json script(s) ${scriptList} failed (${String(exitCode)}).`,
          "Fix the errors and re-run the script before claiming the task is done.",
          tailText(stdout, 800) ? `Output tail:\n${tailText(stdout, 800)}` : "",
        ]
          .filter(Boolean)
          .join(" "),
      }),
    );
    process.exit(0);
  }
}

if (event === "postToolUseFailure") {
  const err =
    typeof input.error_message === "string" ? input.error_message : "failed";
  // Cursor often reports non-zero Shell as postToolUseFailure; parse ELIFECYCLE exit.
  const exitCode = parseShellExitCode(input.tool_output, input);
  recordPackageScriptFailures(
    projectRoot,
    id,
    command,
    invoked,
    exitCode,
    tailText(err, 800),
  );
  const scriptList = invoked.map((n) => `\`${n}\``).join(", ");
  const codeLabel = exitCode === null ? "unknown exit" : String(exitCode);
  process.stdout.write(
    JSON.stringify({
      additional_context: [
        `package.json script(s) ${scriptList} failed (${codeLabel}).`,
        "Fix the errors and re-run the script before claiming the task is done.",
        tailText(err, 800) ? `Output tail:\n${tailText(err, 800)}` : "",
      ]
        .filter(Boolean)
        .join(" "),
    }),
  );
  process.exit(0);
}

process.stdout.write("{}");
process.exit(0);
