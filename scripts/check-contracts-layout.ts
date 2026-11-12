/**
 * @file verifies Contracts files live only under allowed slug folders (ADR-0003).
 */

import { existsSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { CONTRACTS_SLUG_DIRS } from "./architecture/pageSlugs";
import { listTypeScriptFiles } from "./listTypeScriptFiles";

const SLUG_DIRS = new Set<string>(CONTRACTS_SLUG_DIRS);

const FORBIDDEN_RELS = [
  join("src", "contracts", "marketingPages.ts"),
  join("src", "contracts", "inquiry"),
] as const;

function fail(message: string): never {
  throw new Error(`check-contracts-layout: ${message}`);
}

function isAllowedContractsPath(rel: string): boolean {
  const parts = rel.split("/");
  if (parts.length < 2) {
    return false;
  }
  return SLUG_DIRS.has(parts[0] ?? "");
}

/**
 * Enforces slug folders only; no loose `.ts` at contracts root or `contracts/inquiry/`.
 *
 * @param repoRoot - Repository root (defaults to cwd).
 */
export function assertContractsLayout(repoRoot: string = process.cwd()): void {
  const contractsRoot = join(repoRoot, "src", "contracts");
  if (!existsSync(contractsRoot)) {
    fail(`missing ${join("src", "contracts")}`);
  }

  for (const rel of FORBIDDEN_RELS) {
    if (existsSync(join(repoRoot, rel))) {
      fail(`forbidden path ${rel}`);
    }
  }

  const rootEntries = readdirSync(contractsRoot, { withFileTypes: true });
  for (const entry of rootEntries) {
    if (entry.isFile() && entry.name.endsWith(".ts")) {
      fail(`no loose .ts at src/contracts/ (found ${entry.name})`);
    }
    if (entry.isDirectory() && entry.name === "inquiry") {
      fail("forbid src/contracts/inquiry/ — use contacts/ or calculator/");
    }
  }

  for (const file of listTypeScriptFiles(contractsRoot)) {
    const rel = relative(contractsRoot, file);
    if (!isAllowedContractsPath(rel)) {
      fail(`unexpected path src/contracts/${rel}`);
    }
  }
}

/** CLI entry (also invoked from tests for coverage). */
export function main(): void {
  try {
    assertContractsLayout();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
  process.stderr.write("check-contracts-layout: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
