/**
 * @file C7-3 — at most ten files under `src/contracts/calculator/`.
 */

import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { gitRepoRoot } from "./gitRoot";

const MAX_FILES = 10;

function listAllFilesRecursive(dir: string): string[] {
  const files: string[] = [];
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) {
      files.push(...listAllFilesRecursive(abs));
    } else {
      files.push(abs);
    }
  }
  return files;
}

function main(): void {
  const root = gitRepoRoot();
  const dir = join(root, "src/contracts/calculator");
  let files: string[];
  try {
    files = listAllFilesRecursive(dir);
  } catch (err: unknown) {
    const code =
      err && typeof err === "object" && "code" in err
        ? String((err as NodeJS.ErrnoException).code)
        : "";
    if (code === "ENOENT") {
      process.stderr.write(
        "contracts-ceiling: ok (no calculator contracts yet)\n",
      );
      return;
    }
    throw err;
  }
  if (files.length > MAX_FILES) {
    process.stderr.write(
      `contracts-ceiling: ${String(files.length)} files in src/contracts/calculator/ (max ${String(MAX_FILES)})\n`,
    );
    process.exit(1);
  }
  process.stderr.write(
    `contracts-ceiling: ok (${String(files.length)} files)\n`,
  );
}

main();
