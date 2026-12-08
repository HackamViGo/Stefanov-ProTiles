/**
 * @file validates committed content JSON with zod parsers (C8-12; price-list copy).
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ZodError } from "zod";
import {
  parsePricingCatalog,
  type PricingCatalog,
} from "../../src/contracts/pricing/catalogSchema";
import { parsePricingDisplayLabels } from "../../src/contracts/pricing/displayLabelsSchema";
import { parsePriceListPageCopy } from "../../src/contracts/price-list/priceListPageSchema";
import { gitRepoRoot } from "./gitRoot";

const CATALOG_REL = "content/site/list-of-prices.json";
const DISPLAY_LABELS_REL = "content/site/pricing-display-labels.json";
const PRICE_LIST_PAGE_REL = "content/price-list/pricing-page.json";

type ContentCheck = {
  relPath: string;
  validate: (root: string) => void;
};

/** Per-branch JSON paths and matchers are added in calculator build step 4. */
const CONTENT_CHECKS: ContentCheck[] = [
  {
    relPath: CATALOG_REL,
    validate(root) {
      parsePricingCatalog(readJson(root, CATALOG_REL));
    },
  },
  {
    relPath: DISPLAY_LABELS_REL,
    validate(root) {
      parsePricingDisplayLabels(readJson(root, DISPLAY_LABELS_REL));
    },
  },
  {
    relPath: PRICE_LIST_PAGE_REL,
    validate(root) {
      parsePriceListPageCopy(readJson(root, PRICE_LIST_PAGE_REL));
    },
  },
];

function readJson(root: string, rel: string): unknown {
  const abs = join(root, rel);
  let text: string;
  try {
    text = readFileSync(abs, "utf8");
  } catch {
    throw new Error(`${rel}: unable to read file`);
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error(`${rel}: invalid JSON`);
  }
}

function formatZodError(relPath: string, error: ZodError): string {
  const lines = error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
    return `${relPath}: ${path}: ${issue.message}`;
  });
  return lines.join("\n");
}

/**
 * Ensures every public catalog section id has a price-list page title.
 *
 * @param catalog - Parsed tariff catalog.
 * @param sectionLabels - Section titles from pricing-page.json.
 * @throws When a public row references a section without a title.
 */
export function assertPublicSectionsLabeled(
  catalog: PricingCatalog,
  sectionLabels: Record<string, string>,
): void {
  for (const item of catalog.items) {
    if (item.visibility !== "public") {
      continue;
    }
    const label = sectionLabels[item.section];
    if (label === undefined || label.length === 0) {
      throw new Error(
        `${CATALOG_REL}: public row ${item.code} section "${item.section}" has no label in ${PRICE_LIST_PAGE_REL}`,
      );
    }
  }
}

function validateCatalogSections(root: string): void {
  const catalog = parsePricingCatalog(readJson(root, CATALOG_REL));
  const pageCopy = parsePriceListPageCopy(readJson(root, PRICE_LIST_PAGE_REL));
  assertPublicSectionsLabeled(catalog, pageCopy.sectionLabels);
}

function runContentCheck(root: string, check: ContentCheck): void {
  try {
    check.validate(root);
  } catch (error) {
    if (error instanceof ZodError) {
      console.error(formatZodError(check.relPath, error));
      process.exit(1);
    }
    throw error;
  }
}

function main(): void {
  const root = gitRepoRoot();
  try {
    for (const check of CONTENT_CHECKS) {
      runContentCheck(root, check);
    }
    validateCatalogSections(root);
    process.stdout.write("content-schema: ok\n");
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main();
