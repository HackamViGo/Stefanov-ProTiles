/**
 * @file Strict JSON.parse for tracked `.json`; JSONC only for `.jsonc` + tsconfig*.json.
 */

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { invokeIfCli, runCheckMain } from "./cli/runCheckCli";

function fail(message: string): never {
  throw new Error(`check-json-parse: ${message}`);
}

function listTracked(repoRoot: string): string[] {
  const result = spawnSync("git", ["ls-files", "-z"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    fail(`git ls-files failed: ${result.stderr || "unknown"}`);
  }
  return (result.stdout || "")
    .split("\0")
    .map((p) => p.replace(/\\/g, "/"))
    .filter(Boolean);
}

function isJsoncPath(rel: string): boolean {
  const base = rel.split("/").pop() ?? rel;
  if (rel.endsWith(".jsonc")) return true;
  return /^tsconfig.*\.json$/i.test(base);
}

function stripJsonc(text: string): string {
  // Remove // and /* */ comments outside strings; drop trailing commas before } or ].
  let out = "";
  let i = 0;
  let inString = false;
  let escape = false;
  while (i < text.length) {
    const ch = text[i] ?? "";
    if (inString) {
      out += ch;
      if (escape) {
        escape = false;
      } else if (ch === "\\") {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      i += 1;
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "/") {
      i += 2;
      while (i < text.length && text[i] !== "\n") i += 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      i += 2;
      while (i + 1 < text.length && !(text[i] === "*" && text[i + 1] === "/")) {
        i += 1;
      }
      i += 2;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out.replace(/,(\s*[}\]])/g, "$1");
}

/**
 * Validates tracked JSON / JSONC files.
 *
 * @param repoRoot - Repository root.
 */
export function assertJsonParse(repoRoot: string = process.cwd()): void {
  const problems: string[] = [];
  for (const rel of listTracked(repoRoot)) {
    if (!rel.endsWith(".json") && !rel.endsWith(".jsonc")) continue;
    const abs = join(repoRoot, rel);
    const raw = readFileSync(abs, "utf8");
    try {
      if (isJsoncPath(rel)) {
        JSON.parse(stripJsonc(raw));
      } else {
        JSON.parse(raw);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      problems.push(`${rel}: ${message}`);
    }
  }
  if (problems.length > 0) {
    fail(`parse failures:\n${problems.join("\n")}`);
  }
}

function main(): void {
  runCheckMain("check-json-parse: OK\n", () => {
    assertJsonParse();
  });
}

invokeIfCli(import.meta.url, main);
