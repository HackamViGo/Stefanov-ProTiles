// Stop hook: runs `check:stop` when the lead's turn ends with changed files.
// On failure it blocks the stop and hands Claude the first 30 lines of output.
import { spawnSync } from "node:child_process";

import { readStdin } from "./lib/rules.mjs";

let input;
try {
  input = await readStdin();
} catch (error) {
  console.error(`stop-check: ${error.message}`);
  process.exit(2);
}

// WHY: Claude is already continuing because of this hook; a second block
// would loop. The next turn end runs the check again.
if (input.stop_hook_active === true) process.exit(0);

const status = spawnSync("git", ["status", "--porcelain"], {
  encoding: "utf8",
  timeout: 10_000,
});
if (status.status !== 0) {
  console.error(
    `stop-check: git status failed (exit ${status.status}): ${status.stderr || status.error?.message}`,
  );
  process.exit(2);
}
// WHY: a turn that changed no file has nothing for the quick check to see.
if (!status.stdout.trim()) process.exit(0);

const run = spawnSync("pnpm", ["run", "--silent", "check:stop"], {
  encoding: "utf8",
  timeout: 110_000,
});
if (run.status === 0) process.exit(0);

const lines =
  `${run.stdout || ""}\n${run.stderr || ""}\n${run.error?.message || ""}`
    .split("\n")
    .filter((l) => l.trim());
const more = lines.length > 30 ? `\n... ${lines.length - 30} more lines` : "";
console.log(
  JSON.stringify({
    decision: "block",
    reason:
      "check:stop failed. Fix these in the code (no gate edits, no ignores without an inline WHY):\n" +
      lines.slice(0, 30).join("\n") +
      more,
  }),
);
