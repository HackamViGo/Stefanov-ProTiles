/**
 * @file Lists source file line counts; never fails (data for future caps).
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { gitRepoRoot } from "../checks/gitRoot";

const ROOTS = ["src", "scripts", "tests"];

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    const st = statSync(abs);
    if (st.isDirectory()) {
      if (name === "node_modules" || name === ".next") {
        continue;
      }
      walk(abs, acc);
    } else if (/\.(ts|tsx|mjs|cjs|css)$/.test(name)) {
      acc.push(abs);
    }
  }
  return acc;
}

function lineCount(file: string): number {
  return readFileSync(file, "utf8").split("\n").length;
}

function main(): void {
  const root = gitRepoRoot();
  const rows: { lines: number; rel: string }[] = [];
  for (const segment of ROOTS) {
    const absRoot = join(root, segment);
    try {
      for (const file of walk(absRoot)) {
        rows.push({ lines: lineCount(file), rel: file.slice(root.length + 1) });
      }
    } catch {
      /* missing tree is fine */
    }
  }
  rows.sort((a, b) => b.lines - a.lines);
  for (const row of rows.slice(0, 40)) {
    process.stderr.write(`${String(row.lines).padStart(5)}  ${row.rel}\n`);
  }
  process.stderr.write(
    `size-report: ${String(rows.length)} files listed (top 40 shown)\n`,
  );
}

main();
