/**
 * @file Scans tracked text files for private keys, AKIA ids, and tokenized webhooks.
 */

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { invokeIfCli, runCheckMain } from "../cli/runCheckCli";

const PATTERNS: { name: string; regex: RegExp }[] = [
  {
    name: "private-key",
    regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  },
  { name: "aws-access-key", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  {
    name: "webhook-token-url",
    regex:
      /https?:\/\/(?:hooks\.slack\.com\/services\/|discord(?:app)?\.com\/api\/webhooks\/)[^\s"'`]+/i,
  },
];

const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".css",
  ".md",
  ".json",
  ".jsonc",
  ".yml",
  ".yaml",
  ".toml",
  ".txt",
  ".env",
  ".mjs",
  ".cjs",
  ".sh",
  ".html",
  ".svg",
]);

type AllowlistEntry = {
  file: string;
  line: number;
  kind?: string;
  note?: string;
};

type AllowlistFile = {
  entries?: AllowlistEntry[];
  secretAllowlist?: AllowlistEntry[];
};

/** One secret-pattern hit. */
export type SecretFinding = {
  /** Repo-relative path. */
  file: string;
  /** 1-based line number. */
  line: number;
  /** Pattern name that matched. */
  kind: string;
  /** Source line text. */
  text: string;
};

function loadAllowlistKeys(repoRoot: string): Set<string> {
  const path = join(repoRoot, "scripts", "bypass-allowlist.json");
  if (!existsSync(path)) return new Set();
  const parsed = JSON.parse(readFileSync(path, "utf8")) as AllowlistFile;
  const rows = [
    ...(parsed.secretAllowlist ?? []),
    ...(parsed.entries ?? []).filter((e) =>
      (e.kind ?? "").toLowerCase().includes("secret"),
    ),
  ];
  const keys = new Set<string>();
  for (const row of rows) {
    if (!row.note || row.note.trim() === "") continue;
    keys.add(`${row.file.replace(/\\/g, "/")}:${String(row.line)}`);
  }
  return keys;
}

/**
 * Lists tracked text-ish paths via `git ls-files`.
 *
 * @param repoRoot - Repository root.
 * @returns Repo-relative paths.
 * @throws When `git ls-files` fails.
 */
export function listTrackedTextFiles(repoRoot: string): string[] {
  const result = spawnSync("git", ["ls-files", "-z"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(
      `secrets-scan: git ls-files failed: ${result.stderr || "unknown"}`,
    );
  }
  return (result.stdout || "")
    .split("\0")
    .map((p) => p.replace(/\\/g, "/"))
    .filter((p) => {
      if (!p) return false;
      const base = p.split("/").pop() ?? p;
      if (base === "Dockerfile" || base.startsWith(".")) {
        if (base.startsWith(".env")) return true;
      }
      const dot = base.lastIndexOf(".");
      if (dot === -1) return false;
      return TEXT_EXTENSIONS.has(base.slice(dot));
    });
}

/**
 * Scans tracked files for secret patterns.
 *
 * @param repoRoot - Repository root.
 * @returns Unallowlisted findings.
 */
export function scanSecrets(repoRoot: string): SecretFinding[] {
  const allow = loadAllowlistKeys(repoRoot);
  const findings: SecretFinding[] = [];
  for (const rel of listTrackedTextFiles(repoRoot)) {
    const abs = join(repoRoot, rel);
    if (!existsSync(abs)) continue;
    let text: string;
    try {
      text = readFileSync(abs, "utf8");
    } catch {
      continue;
    }
    const lines = text.split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const pattern of PATTERNS) {
        if (!pattern.regex.test(line)) continue;
        const key = `${rel}:${String(index + 1)}`;
        if (allow.has(key)) continue;
        findings.push({
          file: rel,
          line: index + 1,
          kind: pattern.name,
          text: line.trim().slice(0, 120),
        });
      }
    });
  }
  return findings;
}

/**
 * Exits non-zero when unallowlisted secrets are found.
 *
 * @param repoRoot - Repository root.
 * @throws When unallowlisted secret patterns are present.
 */
export function assertNoSecrets(repoRoot: string = process.cwd()): void {
  const findings = scanSecrets(repoRoot);
  if (findings.length === 0) return;
  const detail = findings
    .map((f) => `${f.file}:${String(f.line)} [${f.kind}] ${f.text}`)
    .join("\n");
  throw new Error(`secrets-scan: potential secrets found:\n${detail}`);
}

function main(): void {
  runCheckMain("secrets-scan: OK\n", () => {
    assertNoSecrets();
  });
}

invokeIfCli(import.meta.url, main);
