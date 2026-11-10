/**
 * @file verifies Logic files live only under allowed folders (ADR-0003).
 */

import { existsSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { listTypeScriptFiles } from "./listTypeScriptFiles";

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
  throw new Error(`check-logic-layout: ${message}`);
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
 *
 * @param repoRoot - Repository root (defaults to cwd).
 */
export function assertLogicLayout(repoRoot: string = process.cwd()): void {
  const logicRoot = join(repoRoot, "src", "logic");
  if (!existsSync(logicRoot)) {
    fail(`missing ${join("src", "logic")}`);
  }

  for (const file of listTypeScriptFiles(logicRoot)) {
    const rel = relative(logicRoot, file);
    const top = rel.split("/")[0] ?? "";
    if (!isAllowedLogicPath(rel)) {
      fail(`unexpected path src/logic/${rel}`);
    }

    const base = file.split("/").pop() ?? "";
    if (PRICING_CATALOG_NAMES.has(base) && top !== "shared") {
      fail(`pricing catalog ${base} must live under src/logic/shared/`);
    }
  }

  if (existsSync(join(repoRoot, "src", "site"))) {
    fail("forbid src/site after Phase 3 — use src/logic");
  }
}

function main(): void {
  try {
    assertLogicLayout();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
  process.stderr.write("check-logic-layout: OK\n");
}

const isCliEntry =
  process.argv[1] !== undefined &&
  resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isCliEntry) {
  main();
}
