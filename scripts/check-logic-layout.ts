/**
 * @file verifies Logic files live only under allowed folders (ADR-0003).
 */

import { existsSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LOGIC_ROOT = join("src", "logic");

/** Pricing catalog stack — must stay under logic/shared (calculator + price-list). */
const PRICING_CATALOG_NAMES = new Set([
  "loadPricingCatalog.ts",
  "loadPricingDisplayLabels.ts",
  "listPublicCatalogBySection.ts",
  "formatCatalogLaborPrice.ts",
  "parsePricingDisplayLabels.ts",
  "parsePricingOfferBadges.ts",
  "pricingDisplayLabels.ts",
  "pricingTypes.ts",
]);

function fail(message: string): never {
  console.error(`check-logic-layout: ${message}`);
  process.exit(1);
}

function listTsFiles(dir: string, acc: string[] = []): string[] {
  if (!existsSync(dir)) {
    return acc;
  }
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      listTsFiles(full, acc);
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      acc.push(full);
    }
  }
  return acc;
}

function isAllowedLogicPath(rel: string): boolean {
  const parts = rel.split("/");
  if (parts.length < 2) {
    return false;
  }
  const top = parts[0];
  if (top === "shared" || top === "site") {
    return true;
  }
  const slugDirs = new Set([
    "home",
    "about-us",
    "services",
    "projects",
    "privacy-policy",
    "contacts",
    "price-list",
    "calculator",
  ]);
  return slugDirs.has(top ?? "");
}

/**
 * Enforces logic/shared, logic/site, logic/<slug> only; pricing catalog in shared.
 */
export function assertLogicLayout(): void {
  if (!existsSync(LOGIC_ROOT)) {
    fail(`missing ${LOGIC_ROOT}`);
  }

  for (const file of listTsFiles(LOGIC_ROOT)) {
    const rel = relative(LOGIC_ROOT, file);
    const top = rel.split("/")[0] ?? "";
    if (!isAllowedLogicPath(rel)) {
      fail(`unexpected path src/logic/${rel}`);
    }

    const base = file.split("/").pop() ?? "";
    if (PRICING_CATALOG_NAMES.has(base) && top !== "shared") {
      fail(`pricing catalog ${base} must live under src/logic/shared/`);
    }
  }

  if (existsSync(join("src", "site"))) {
    fail("forbid src/site after Phase 3 — use src/logic");
  }
}

function main(): void {
  assertLogicLayout();
  process.stderr.write("check-logic-layout: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
