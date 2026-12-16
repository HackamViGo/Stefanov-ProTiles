// PostToolUse hook: formats the file Claude just edited with Prettier, and runs
// Stylelint on site CSS, so these fail here and not at commit (ADR-0040).
import { spawnSync } from "node:child_process";

import { readStdin, toRepoPath } from "./lib/rules.mjs";

// WHY: exit 2 hands stderr to Claude, so a failure is never silent (ADR-0024).
function fail(message) {
  console.error(`format-edited: ${message}`);
  process.exit(2);
}

let input;
try {
  input = await readStdin();
} catch (error) {
  fail(error.message);
}

const file = String(input.tool_input?.file_path || "");
if (!file) fail("the hook input has no tool_input.file_path");

// WHY: a file outside the repo (memory, scratchpad) is not ours to format.
const path = toRepoPath(file);
if (path === null) process.exit(0);

function run(args) {
  const result = spawnSync("pnpm", ["exec", ...args], {
    cwd: process.env.CLAUDE_PROJECT_DIR,
    encoding: "utf8",
    timeout: 25_000,
  });
  if (result.status !== 0) {
    fail(
      `${args[0]} failed on ${path} (exit ${result.status}):\n` +
        `${result.stdout || ""}${result.stderr || ""}${result.error?.message || ""}`,
    );
  }
}

// Prettier skips the paths in .prettierignore and file types it does not know.
run(["prettier", "--write", "--ignore-unknown", "--log-level", "warn", file]);

// Same scope as `lint:style`.
if (path.startsWith("src/") && path.endsWith(".css")) {
  run(["stylelint", "--fix", "--max-warnings", "0", file]);
}
