/**
 * @file Checks tracked text files against root `.editorconfig` rules.
 */

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { invokeIfCli, runCheckMain } from "../cli/runCheckCli";

/** One EditorConfig violation. */
export type EditorConfigFinding = {
  /** Repo-relative path. */
  file: string;
  /** 1-based line number. */
  line: number;
  /** Human-readable rule failure. */
  reason: string;
};

const CODE_EXT = new Set([".ts", ".tsx", ".js", ".mjs", ".cjs", ".css"]);

const JSDOC_STAR = /^\s*\*(?: |$)/;
const JSDOC_END = /^\s*\*\/$/;

function listTracked(repoRoot: string): string[] {
  const result = spawnSync("git", ["ls-files", "-z"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    throw new Error(`editorconfig-check: git ls-files failed`);
  }
  return (result.stdout || "")
    .split("\0")
    .map((p) => p.replace(/\\/g, "/"))
    .filter(Boolean);
}

function isTextPath(rel: string): boolean {
  return /\.(?:[cm]?[jt]sx?|css|md|json|jsonc|ya?ml|html|mjs|cjs)$/i.test(rel);
}

/**
 * Scans tracked files for EditorConfig violations.
 *
 * @param repoRoot - Repository root.
 * @returns Findings.
 */
export function scanEditorConfig(repoRoot: string): EditorConfigFinding[] {
  const findings: EditorConfigFinding[] = [];
  for (const rel of listTracked(repoRoot)) {
    if (!isTextPath(rel)) continue;
    const abs = join(repoRoot, rel);
    if (!existsSync(abs)) continue;
    let buf: Buffer;
    try {
      buf = readFileSync(abs);
    } catch {
      continue;
    }
    // charset utf-8: reject obvious non-utf8 null-heavy binaries already filtered
    if (buf.includes(0)) {
      findings.push({
        file: rel,
        line: 1,
        reason: "binary/null byte (charset utf-8 expected)",
      });
      continue;
    }
    const text = buf.toString("utf8");
    if (text.includes("\r")) {
      findings.push({ file: rel, line: 1, reason: "CRLF forbidden (LF only)" });
    }
    if (text.length > 0 && !text.endsWith("\n")) {
      findings.push({
        file: rel,
        line: text.split("\n").length,
        reason: "missing final newline",
      });
    }
    const base = rel.split("/").pop() ?? rel;
    const ext = base.includes(".") ? base.slice(base.lastIndexOf(".")) : "";
    const isMd = ext === ".md";
    const isCode = CODE_EXT.has(ext);
    if (isMd || !isCode) continue;

    const lines = text.split("\n");
    let inBlock = false;
    lines.forEach((line, index) => {
      if (line.includes("/*")) inBlock = true;
      if (JSDOC_STAR.test(line) || JSDOC_END.test(line)) {
        if (line.includes("*/")) inBlock = false;
        return;
      }
      if (inBlock) {
        if (line.includes("*/")) inBlock = false;
        return;
      }
      if (line.includes("\t")) {
        findings.push({
          file: rel,
          line: index + 1,
          reason: "tab character (indent_style space)",
        });
        return;
      }
      const lead = line.match(/^( +)/);
      const spaces = lead?.[1];
      if (spaces === undefined) return;
      const first = line.trimStart()[0];
      if (first === undefined) return;
      if (spaces.length % 2 !== 0) {
        findings.push({
          file: rel,
          line: index + 1,
          reason: "leading spaces not multiple of 2",
        });
      }
    });
  }
  return findings;
}

/**
 * Asserts EditorConfig compliance.
 *
 * @param repoRoot - Repository root.
 * @throws When any tracked text file violates EditorConfig rules.
 */
export function assertEditorConfig(repoRoot: string = process.cwd()): void {
  const findings = scanEditorConfig(repoRoot);
  if (findings.length === 0) return;
  const detail = findings
    .slice(0, 50)
    .map((f) => `${f.file}:${String(f.line)} ${f.reason}`)
    .join("\n");
  throw new Error(`editorconfig-check:\n${detail}`);
}

function main(): void {
  runCheckMain("editorconfig-check: OK\n", () => {
    assertEditorConfig();
  });
}

invokeIfCli(import.meta.url, main);
