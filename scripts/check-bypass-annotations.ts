/**
 * @file fails on bypass annotations in src/ and scripts/ outside owner allowlist.
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCAN_ROOTS = ["src", "scripts", "tests"] as const;
const EXTENSIONS = new Set([".ts", ".tsx", ".mjs", ".cjs", ".js"]);
const ALLOWLIST_PATH = join("scripts", "bypass-allowlist.json");

/** Meta scripts that mention bypass terms when enforcing rules, not when bypassing. */
const SKIP_FILES = new Set([
  "scripts/check-bypass-annotations.ts",
  "scripts/check-tsdoc.ts",
]);

const BYPASS_PATTERNS: { name: string; regex: RegExp }[] = [
  { name: "eslint-disable", regex: /eslint-disable(?:-next-line|-line)?/ },
  { name: "@ts-ignore", regex: /@ts-ignore\b/ },
  { name: "@ts-expect-error", regex: /@ts-expect-error\b/ },
  {
    name: "depcruise-ignore",
    regex: /(?:dependency-cruiser|cruise)\s+ignore/i,
  },
  { name: "knip-ignore", regex: /@knipignore|knip-ignore/i },
];

type AllowlistEntry = {
  file: string;
  line: number;
  kind?: string;
  note?: string;
};

type AllowlistFile = {
  entries: AllowlistEntry[];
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

function walkFiles(dir: string, acc: string[]): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, acc);
    } else if (entry.isFile()) {
      const ext = entry.name.includes(".")
        ? entry.name.slice(entry.name.lastIndexOf("."))
        : "";
      if (EXTENSIONS.has(ext)) acc.push(full);
    }
  }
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

  for (const root of SCAN_ROOTS) {
    const files: string[] = [];
    walkFiles(join(repoRoot, root), files);
    for (const file of files) {
      const rel = relative(repoRoot, file).replace(/\\/g, "/");
      if (rel === ALLOWLIST_PATH.replace(/\\/g, "/")) continue;
      if (SKIP_FILES.has(rel)) continue;

      const lines = readFileSync(file, "utf8").split(/\r?\n/);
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
 * Scans configured trees for bypass annotations.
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
  try {
    assertBypassAnnotations();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
  process.stderr.write("check-bypass-annotations: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
