#!/usr/bin/env node
/**
 * postToolUse / postToolUseFailure (Shell): track package.json script outcomes.
 */

import { readStdinJson } from "./agent-lib.mjs";
import {
  clearPackageScriptFailures,
  extractInvokedPackageScripts,
  loadPackageScriptNames,
  parseShellExitCode,
  recordPackageScriptFailures,
  tailText,
} from "./agent-package-scripts.mjs";

const input = readStdinJson();
const projectRoot = process.cwd();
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
  const exitCode = parseShellExitCode(input.tool_output);
  const stdout =
    typeof input.tool_output === "string"
      ? (() => {
          try {
            const parsed = JSON.parse(input.tool_output);
            return typeof parsed.stdout === "string"
              ? parsed.stdout
              : typeof parsed.stderr === "string"
                ? parsed.stderr
                : input.tool_output;
          } catch {
            return input.tool_output;
          }
        })()
      : "";

  if (exitCode === 0) {
    clearPackageScriptFailures(projectRoot, invoked);
    process.stdout.write("{}");
    process.exit(0);
  }

  if (exitCode !== null && exitCode !== 0) {
    recordPackageScriptFailures(
      projectRoot,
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
  recordPackageScriptFailures(
    projectRoot,
    command,
    invoked,
    null,
    tailText(err, 800),
  );
  const scriptList = invoked.map((n) => `\`${n}\``).join(", ");
  process.stdout.write(
    JSON.stringify({
      additional_context: [
        `Shell did not finish for package.json script(s) ${scriptList}: ${err}.`,
        "Fix the issue and re-run before completing the task.",
      ].join(" "),
    }),
  );
  process.exit(0);
}

process.stdout.write("{}");
process.exit(0);
