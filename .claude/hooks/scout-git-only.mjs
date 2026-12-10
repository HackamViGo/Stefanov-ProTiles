// PreToolUse hook for the repo-scout subagent (see .claude/agents/repo-scout.md).
// WHY: repo-scout needs Bash only to read git history and diffs. This hook
// allows a single read-only git command and blocks everything else (exit 2).
import { readFileSync } from "node:fs";

const ALLOWED = new Set(["diff", "show", "log", "status"]);
// WHY: these options make git write a file or run an external program.
const FORBIDDEN_OPTION = /(^|\s)--(output|ext-diff|textconv)\b/;
// WHY: no chaining, pipes, redirects or command substitution.
const SHELL_META = /[;&|<>`$\n\\]/;

const input = JSON.parse(readFileSync(0, "utf8"));
const command = String(input?.tool_input?.command ?? "").trim();
const words = command.split(/\s+/);

const ok =
  words[0] === "git" &&
  ALLOWED.has(words[1] ?? "") &&
  !SHELL_META.test(command) &&
  !FORBIDDEN_OPTION.test(command);

if (!ok) {
  process.stderr.write(
    "repo-scout: only one read-only command is allowed: " +
      "git diff | git show | git log | git status, with no pipes or redirects.\n",
  );
  process.exit(2);
}
process.exit(0);
