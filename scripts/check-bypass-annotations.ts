/**
 * @file Fails on bypass annotations outside the owner allowlist (tracked sources).
 */

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { invokeIfCli, runCheckMain } from "./cli/runCheckCli";
import { walkDirectory } from "./cli/walkDirectory";

const ALLOWLIST_PATH = join("scripts", "bypass-allowlist.json");
const SCAN_ROOTS = ["src", "scripts", "tests"] as const;

/** Meta scripts that mention bypass terms when enforcing rules, not when bypassing. */
const SKIP_FILES = new Set([
  "scripts/check-bypass-annotations.ts",
  "scripts/check-tsdoc.ts",
]);

const SCAN_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".css",
  ".md",
]);

const BYPASS_PATTERNS: { name: string; regex: RegExp }[] = [
  { name: "eslint-disable", regex: /eslint-disable(?:-next-line|-line)?/ },
  { name: "@ts-ignore", regex: /@ts-ignore\b/ },
  { name: "@ts-expect-error", regex: /@ts-expect-error\b/ },
  { name: "@ts-nocheck", regex: /@ts-nocheck\b/ },
  {
    name: "depcruise-ignore",
    regex: /(?:dependency-cruiser|cruise)\s+ignore/i,
  },
  { name: "knip-ignore", regex: /@knipignore|knip-ignore/i },
  {
    name: "stylelint-disable",
    regex: /stylelint-disable(?:-next-line|-line)?/,
  },
  { name: "prettier-ignore", regex: /prettier-ignore\b/ },
  {
    name: "markdownlint-disable",
    regex: /markdownlint-disable(?:-file|-line)?/,
  },
  { name: "istanbul-ignore", regex: /istanbul\s+ignore\b/ },
  { name: "c8-ignore", regex: /c8\s+ignore\b/ },
  { name: "v8-ignore", regex: /v8\s+ignore\b/ },
];

type AllowlistEntry = {
  file: string;
  line: number;
  kind?: string;
  note?: string;
};

type AllowlistFile = {
  entries: AllowlistEntry[];
  skippedPaths?: string[];
};

function fail(message: string): never {
  throw new Error(`check-bypass-annotations: ${message}`);
}

function isBypassCommentLine(text: string): boolean {
  const trimmed = text.trimStart();
  return (
    trimmed.startsWith("//") ||
    trimmed.startsWith("/*") ||
    trimmed.startsWith("*") ||
    trimmed.startsWith("<!--")
  );
}

function hasScanExtension(rel: string): boolean {
  const base = rel.split("/").pop() ?? rel;
  const dot = base.lastIndexOf(".");
  if (dot < 0) return false;
  return SCAN_EXTENSIONS.has(base.slice(dot));
}

function walkScanRoots(repoRoot: string): string[] {
  const out: string[] = [];
  for (const root of SCAN_ROOTS) {
    const absRoot = join(repoRoot, root);
    if (!existsSync(absRoot)) continue;
    walkDirectory(absRoot, (full, name) => {
      const dot = name.lastIndexOf(".");
      const ext = dot >= 0 ? name.slice(dot) : "";
      if (!SCAN_EXTENSIONS.has(ext)) return;
      out.push(relative(repoRoot, full).replace(/\\/g, "/"));
    });
  }
  return out;
}

/**
 * Lists scan targets via `git ls-files` (ts/tsx/js/mjs/cjs/css/md).
 * Falls back to walking src/scripts/tests for fixture repos without git.
 *
 * @param repoRoot - Repository root.
 * @returns Repo-relative paths.
 */
export function listTrackedBypassScanFiles(repoRoot: string): string[] {
  const result = spawnSync("git", ["ls-files", "-z"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (result.status === 0) {
    const tracked = (result.stdout || "")
      .split("\0")
      .map((p) => p.replace(/\\/g, "/"))
      .filter((rel) => rel && hasScanExtension(rel));
    if (tracked.length > 0) return tracked;
  }
  return walkScanRoots(repoRoot);
}

function loadAllowlistFile(repoRoot: string): AllowlistFile {
  const full = join(repoRoot, ALLOWLIST_PATH);
  if (!existsSync(full)) {
    fail(`missing ${ALLOWLIST_PATH}`);
  }
  return JSON.parse(readFileSync(full, "utf8")) as AllowlistFile;
}

function loadAllowlist(repoRoot: string): Set<string> {
  const parsed = loadAllowlistFile(repoRoot);
  const keys = new Set<string>();
  for (const row of parsed.entries) {
    keys.add(`${row.file.replace(/\\/g, "/")}:${String(row.line)}`);
  }
  return keys;
}

/** One unallowlisted bypass annotation hit. */
export type BypassFinding = {
  /** Repo-relative file path. */
  file: string;
  /** 1-based line number. */
  line: number;
  /** Matched bypass pattern name. */
  kind: string;
  /** Source line text. */
  text: string;
};

function collectBypassHits(repoRoot: string): {
  keys: Set<string>;
  findings: BypassFinding[];
} {
  const allowlisted = loadAllowlist(repoRoot);
  const keys = new Set<string>();
  const findings: BypassFinding[] = [];

  for (const rel of listTrackedBypassScanFiles(repoRoot)) {
    if (rel === ALLOWLIST_PATH.replace(/\\/g, "/")) continue;
    if (SKIP_FILES.has(rel)) continue;

    const lines = readFileSync(join(repoRoot, rel), "utf8").split(/\r?\n/);
    lines.forEach((text, index) => {
      const lineNo = index + 1;
      if (!isBypassCommentLine(text)) return;
      for (const pattern of BYPASS_PATTERNS) {
        if (!pattern.regex.test(text)) continue;
        const key = `${rel}:${String(lineNo)}`;
        keys.add(key);
        if (!allowlisted.has(key)) {
          findings.push({
            file: rel,
            line: lineNo,
            kind: pattern.name,
            text: text.trim(),
          });
        }
      }
    });
  }

  return { keys, findings };
}

/**
 * Reports allowlist rows with empty notes or no matching bypass on that line.
 *
 * @param repoRoot - Repository root.
 * @returns Orphan or invalid allowlist problems.
 */
export function listAllowlistIntegrityProblems(repoRoot: string): string[] {
  const parsed = loadAllowlistFile(repoRoot);
  const problems: string[] = [];
  // skippedPaths schema is enforced by tests/gates/skippedPathsContract.test.ts
  // on the live allowlist (approved registry fixtures omit the field).
  const { keys: hits } = collectBypassHits(repoRoot);

  for (const row of parsed.entries) {
    const file = row.file.replace(/\\/g, "/");
    const key = `${file}:${String(row.line)}`;
    if (row.note === undefined || row.note.trim().length === 0) {
      problems.push(`allowlist entry missing note: ${key}`);
    }
    if (!hits.has(key)) {
      problems.push(`orphan allowlist entry (no bypass on line): ${key}`);
    }
  }

  return problems;
}

/**
 * Scans tracked sources for bypass annotations.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 * @returns Findings not covered by the allowlist.
 */
export function scanBypassAnnotations(repoRoot: string): BypassFinding[] {
  return collectBypassHits(repoRoot).findings;
}

/**
 * Exits the process when unallowlisted bypass annotations exist.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 */
export function assertBypassAnnotations(
  repoRoot: string = process.cwd(),
): void {
  const allowlistProblems = listAllowlistIntegrityProblems(repoRoot);
  if (allowlistProblems.length > 0) {
    fail(`allowlist integrity:\n${allowlistProblems.join("\n")}`);
  }

  const findings = scanBypassAnnotations(repoRoot);
  if (findings.length > 0) {
    const detail = findings
      .map((f) => `${f.file}:${String(f.line)} [${f.kind}] ${f.text}`)
      .join("\n");
    fail(`unallowlisted bypass annotations:\n${detail}`);
  }
}

function main(): void {
  runCheckMain("check-bypass-annotations: OK\n", () => {
    assertBypassAnnotations();
  });
}

invokeIfCli(import.meta.url, main);
