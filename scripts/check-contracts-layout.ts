/**
 * @file verifies Contracts files live only under allowed slug folders (ADR-0003).
 */

import { existsSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { listTypeScriptFiles } from "./listTypeScriptFiles";

const CONTRACTS_ROOT = join("src", "contracts");

const SLUG_DIRS = new Set([
  "site",
  "home",
  "about-us",
  "services",
  "projects",
  "privacy-policy",
  "contacts",
  "price-list",
  "calculator",
]);

const FORBIDDEN_PATHS = new Set([
  join(CONTRACTS_ROOT, "marketingPages.ts"),
  join(CONTRACTS_ROOT, "inquiry"),
]);

function fail(message: string): never {
  console.error(`check-contracts-layout: ${message}`);
  process.exit(1);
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
 */
export function assertContractsLayout(): void {
  if (!existsSync(CONTRACTS_ROOT)) {
    fail(`missing ${CONTRACTS_ROOT}`);
  }

  for (const forbidden of FORBIDDEN_PATHS) {
    if (existsSync(forbidden)) {
      fail(`forbidden path ${forbidden}`);
    }
  }

  const rootEntries = readdirSync(CONTRACTS_ROOT, { withFileTypes: true });
  for (const entry of rootEntries) {
    if (entry.isFile() && entry.name.endsWith(".ts")) {
      fail(`no loose .ts at src/contracts/ (found ${entry.name})`);
    }
    if (entry.isDirectory() && entry.name === "inquiry") {
      fail("forbid src/contracts/inquiry/ — use contacts/ or calculator/");
    }
  }

  for (const file of listTypeScriptFiles(CONTRACTS_ROOT)) {
    const rel = relative(CONTRACTS_ROOT, file);
    if (!isAllowedContractsPath(rel)) {
      fail(`unexpected path src/contracts/${rel}`);
    }
  }
}

function main(): void {
  assertContractsLayout();
  process.stderr.write("check-contracts-layout: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
