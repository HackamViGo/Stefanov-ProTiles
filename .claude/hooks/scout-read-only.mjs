// PreToolUse hook for the repo-scout subagent (see .claude/agents/repo-scout.md).
// WHY: repo-scout reads and never changes anything. This app gives it no Glob
// or Grep tool, so Bash must list and search; this hook allows one read-only
// command and blocks everything else (exit 2). ADR-0029.
import { readFileSync } from "node:fs";

// Commands that only read. Each entry: the options that would write a file,
// run another program, or wait without end.
const READ_ONLY = {
  ls: null,
  tree: /(^|\s)(-o|--output)\b/,
  find: /(^|\s)-(exec|execdir|ok|okdir|delete|fprint|fprint0|fprintf|fls)\b/,
  rg: /(^|\s)--pre(-glob)?\b/,
  grep: null,
  head: null,
  tail: /(^|\s)(-f|-F|--follow)\b/,
  wc: null,
  du: null,
  stat: null,
  file: /(^|\s)(-C|--compile)\b/,
  jq: null,
};

const GIT_READ_ONLY = new Set([
  "diff",
  "show",
  "log",
  "status",
  "ls-files",
  "blame",
  "grep",
]);
// WHY: these git options write a file, run an external program or a pager.
const GIT_FORBIDDEN =
  /(^|\s)(--output|--ext-diff|--textconv|-O|--open-files-in-pager)\b/;

// WHY: one command only: no chaining, pipes, redirects, command substitution
// or variable expansion. A lone `$` (regex end anchor) is allowed.
const SHELL_META = /[;&|<>`\n]|\$[({A-Za-z_]/;

function why(command) {
  if (SHELL_META.test(command))
    return "no pipes, redirects, chaining or $-expansion";
  const words = command.split(/\s+/);
  const [cmd, sub] = words;
  if (cmd === "git") {
    if (!GIT_READ_ONLY.has(sub ?? ""))
      return `git ${sub ?? ""} is not a read-only git command`;
    return GIT_FORBIDDEN.test(command)
      ? "that git option writes or runs a program"
      : null;
  }
  if (!Object.hasOwn(READ_ONLY, cmd))
    return `${cmd} is not on the read-only list`;
  const forbidden = READ_ONLY[cmd];
  return forbidden && forbidden.test(command)
    ? `that ${cmd} option writes, runs a program or never ends`
    : null;
}

let command;
try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  command = String(input?.tool_input?.command ?? "").trim();
} catch (error) {
  process.stderr.write(
    `repo-scout: hook input is not JSON (${error.message}).\n`,
  );
  process.exit(2);
}

const reason = why(command);
if (reason) {
  process.stderr.write(
    `repo-scout: blocked (${reason}). Allowed, one at a time: ` +
      "ls, tree, find, rg, grep, head, tail, wc, du, stat, file, jq, " +
      "git diff|show|log|status|ls-files|blame|grep.\n",
  );
  process.exit(2);
}
process.exit(0);
