/**
 * @file fails on bypass annotations in src/ and scripts/ outside owner allowlist.
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCAN_ROOTS = ["src", "scripts"] as const;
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
  { name: "depcruise-ignore", regex: /cruise\s+ignore/i },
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

function loadAllowlist(repoRoot: string): Set<string> {
  const full = join(repoRoot, ALLOWLIST_PATH);
  if (!existsSync(full)) {
    fail(`missing ${ALLOWLIST_PATH}`);
  }
  const parsed = JSON.parse(readFileSync(full, "utf8")) as AllowlistFile;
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

/**
 * Scans configured trees for bypass annotations.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 * @returns Findings not covered by the allowlist.
 */
export function scanBypassAnnotations(repoRoot: string): BypassFinding[] {
  const allowlisted = loadAllowlist(repoRoot);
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
        for (const pattern of BYPASS_PATTERNS) {
          if (!pattern.regex.test(text)) continue;
          const key = `${rel}:${String(lineNo)}`;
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

  return findings;
}

/**
 * Exits the process when unallowlisted bypass annotations exist.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 */
export function assertBypassAnnotations(
  repoRoot: string = process.cwd(),
): void {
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
