/**
 * @file Writes `.tmp/lint-pass-log.md` only from already-verified tool reports.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  type MatrixToolId,
  type ToolReport,
  findCoverageHoles,
} from "./coverage";

/** Absolute or repo-relative destination for the pass log (gitignored `.tmp`). */
export const DEFAULT_PASS_LOG_REL = join(".tmp", "lint-pass-log.md");

/**
 * Builds markdown grouped by tool → folder → file from verified reports.
 * Must not invent `ok` via glob after exit 0.
 *
 * @param reports - Tool reports already proven against the matrix.
 * @returns Markdown body for `.tmp/lint-pass-log.md`.
 */
export function formatPassLog(reports: readonly ToolReport[]): string {
  const lines: string[] = [
    "# Lint pass log",
    "",
    "Generated from verified tool reports (not a post-hoc glob).",
    "",
  ];

  const byTool = new Map<MatrixToolId, string[]>();
  for (const report of reports) {
    const list = byTool.get(report.tool) ?? [];
    for (const file of report.files) {
      list.push(file.replace(/\\/g, "/"));
    }
    byTool.set(report.tool, list);
  }

  const tools = [...byTool.keys()].sort();
  for (const tool of tools) {
    lines.push(`## ${tool}`, "");
    const files = [...new Set(byTool.get(tool) ?? [])].sort();
    const byFolder = new Map<string, string[]>();
    for (const file of files) {
      const slash = file.lastIndexOf("/");
      const folder = slash === -1 ? "." : file.slice(0, slash);
      const name = slash === -1 ? file : file.slice(slash + 1);
      const bucket = byFolder.get(folder) ?? [];
      bucket.push(name);
      byFolder.set(folder, bucket);
    }
    for (const folder of [...byFolder.keys()].sort()) {
      lines.push(`### ${folder}`, "");
      for (const name of byFolder.get(folder) ?? []) {
        lines.push(`- ${name}`);
      }
      lines.push("");
    }
  }
  return `${lines.join("\n").trimEnd()}\n`;
}

/**
 * Writes the pass log only when coverage has no holes.
 *
 * @param trackedFiles - Paths from `git ls-files`.
 * @param reports - Verified tool reports.
 * @param repoRoot - Repository root.
 * @param relPath - Log path under repo (default `.tmp/lint-pass-log.md`).
 * @throws When coverage holes remain.
 */
export function writePassLogIfComplete(
  trackedFiles: readonly string[],
  reports: readonly ToolReport[],
  repoRoot: string,
  relPath: string = DEFAULT_PASS_LOG_REL,
): void {
  const holes = findCoverageHoles(trackedFiles, reports);
  if (holes.length > 0) {
    const detail = holes
      .slice(0, 20)
      .map((h) => `${h.file} missing ${h.missingTool}`)
      .join("\n");
    throw new Error(
      `write-pass-log: coverage incomplete (${String(holes.length)} holes)\n${detail}`,
    );
  }
  const abs = join(repoRoot, relPath);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, formatPassLog(reports), "utf8");
}
