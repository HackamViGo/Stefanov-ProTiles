// SessionStart hook: gives the lead the session state (branch, changed files,
// open plan task) and the lead-only instructions from .claude/lead.md.
// Stdout becomes model context. Any failure exits 1 with the step named
// (ADR-0024): a non-blocking error the user sees, never a silent gap.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { readStdin } from "./lib/rules.mjs";

// WHY: the platform cap for hook output is 10,000 characters; above it the
// model gets only a file path. 9,000 leaves room for the preview wrapper.
const MAX_OUTPUT = 9000;
const GIT_TIMEOUT_MS = 5000;
const STATUS_LINES = 20;

function fail(step, expected, found) {
  console.error(`session-start hook: ${step}: ${expected} / ${found}`);
  process.exit(1);
}

// WHY: process.cwd() is not allowed as a fallback; a hook started from a
// subfolder would read the wrong repo and report wrong state as true.
const root = process.env.CLAUDE_PROJECT_DIR;
if (!root) {
  fail("env", "CLAUDE_PROJECT_DIR set", "variable missing or empty");
}

let input;
try {
  input = await readStdin();
} catch (error) {
  fail("stdin", "JSON with a `source` field", error.message);
}
if (typeof input.source !== "string" || !input.source) {
  fail("stdin", "`source` string", `found ${JSON.stringify(input.source)}`);
}

function git(step, args) {
  try {
    return execFileSync("git", ["-C", root, ...args], {
      encoding: "utf8",
      timeout: GIT_TIMEOUT_MS,
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (error) {
    return fail(
      step,
      `git ${args.join(" ")} exits 0 within ${GIT_TIMEOUT_MS} ms`,
      `${error.message}; stderr: ${error.stderr || ""}`.trim(),
    );
  }
}

function readFile(step, path) {
  if (!existsSync(path)) fail(step, "file exists", `missing: ${path}`);
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    return fail(step, `${path} readable`, error.message);
  }
}

const branch = git("branch", ["branch", "--show-current"]).trim();
// WHY: an empty name means a detached HEAD; say so instead of printing nothing.
const branchLine = branch || "(detached HEAD)";

const statusLines = git("status", ["status", "--short"])
  .split("\n")
  .filter((l) => l.trim());
const shown = statusLines.slice(0, STATUS_LINES);
const rest = statusLines.length - shown.length;
const statusText = statusLines.length
  ? shown.join("\n") + (rest > 0 ? `\n… ${rest} more` : "")
  : "(clean)";

// WHY: the newest plan is not the running one; finished plans keep unticked
// boxes (2026-12-13-home.md was done with 16 open "- [ ]"). Only a plan whose
// frontmatter says `status: active` counts (rule in .claude/lead.md).
const plansDir = join(root, "docs/superpowers/plans");
if (!existsSync(plansDir)) {
  fail("plans", "folder exists", `missing: ${plansDir}`);
}
const active = readdirSync(plansDir)
  .filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.md$/.test(f))
  .sort()
  .filter((f) => {
    const head = readFile("plan", join(plansDir, f)).split("\n---")[0];
    return /^status:\s*active\s*$/m.test(head);
  });
let planText = "Active plan: none (no plan has `status: active`).";
if (active.length) {
  const name = active[active.length - 1];
  const lines = readFile("plan", join(plansDir, name)).split("\n");
  let heading = "";
  let open = "";
  for (const line of lines) {
    if (/^#{2,4} Task\b/.test(line)) heading = line.replace(/^#+\s*/, "");
    // WHY: anchored at line start; the plan header mentions "- [ ]" in prose.
    if (/^\s*- \[ \]/.test(line)) {
      open = line.trim();
      break;
    }
  }
  const others =
    active.length > 1
      ? `\nAlso marked active: ${active.slice(0, -1).join(", ")}`
      : "";
  planText = open
    ? `Active plan: docs/superpowers/plans/${name}\nOpen task: ${heading || "(no Task heading above it)"}\nFirst open step: ${open}${others}`
    : `Active plan: docs/superpowers/plans/${name}\nNo open step (no "- [ ]" line): mark it done?${others}`;
}

// Page status from PLAN.md: each "## " heading plus its "Status (" line.
const planMd = readFile("PLAN.md", join(root, "PLAN.md")).split("\n");
const pageStatus = [];
for (const line of planMd) {
  if (/^## /.test(line)) pageStatus.push(line.replace(/^## /, "- "));
  else if (/^Status \(/.test(line))
    pageStatus[pageStatus.length - 1] += `: ${line}`;
}

const lead = readFile("lead.md", join(root, ".claude/lead.md")).trim();

const out = [
  "## Session state",
  `Session start (source: ${input.source})`,
  `Branch: ${branchLine}`,
  "Changed files (git status --short):",
  statusText,
  planText,
  "PLAN.md sections:",
  pageStatus.join("\n"),
  "",
  "## Lead instructions",
  lead,
  "",
].join("\n");

if (out.length > MAX_OUTPUT) {
  fail(
    "output size",
    `at most ${MAX_OUTPUT} characters (platform cap 10,000)`,
    `${out.length} characters; shorten .claude/lead.md or the state block`,
  );
}
process.stdout.write(out);
