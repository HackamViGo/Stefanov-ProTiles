/**
 * @file validates committed content JSON with zod parsers (C8-12; price-list copy).
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ZodError } from "zod";
import { buildCatalogIndex } from "../../src/contracts/calculator/catalog";
import { parseBranchDocument } from "../../src/contracts/calculator/branchSchema";
import type { CatalogIndex } from "../../src/contracts/calculator/catalog";
import { parseCalculatorPage } from "../../src/contracts/calculator/calculatorPageSchema";
import type { BranchDocument } from "../../src/contracts/calculator/types";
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
const CALCULATOR_PAGE_REL = "content/calculator/calculator-page.json";
const BRANCH_RELS = [
  "content/calculator/bathroom.json",
  "content/calculator/interior.json",
  "content/calculator/exterior.json",
  "content/calculator/staircase.json",
] as const;

type ContentCheck = {
  relPath: string;
  validate: (root: string) => void;
};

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
  {
    relPath: CALCULATOR_PAGE_REL,
    validate(root) {
      parseCalculatorPage(readJson(root, CALCULATOR_PAGE_REL));
    },
  },
  ...BRANCH_RELS.map((relPath): ContentCheck => ({
    relPath,
    validate(root) {
      const catalog = parsePricingCatalog(readJson(root, CATALOG_REL));
      const branch = parseBranchDocument(readJson(root, relPath));
      assertBranchOptionsAgainstCatalog(
        relPath,
        branch,
        buildCatalogIndex(catalog),
      );
    },
  })),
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

/**
 * Branch options must reference the public catalog only (SPEC C11-7).
 *
 * @param relPath - Branch JSON path.
 * @param branch - Parsed branch document.
 * @param index - Public catalog rows by code.
 * @throws When an option or prompt names a missing or non-public code, or a
 *   quantity option has neither a catalogCode nor a measureId.
 */
export function assertBranchOptionsAgainstCatalog(
  relPath: string,
  branch: BranchDocument,
  index: CatalogIndex,
): void {
  const options = branch.steps.flatMap((step) =>
    step.groups.flatMap((group) => group.options),
  );
  for (const option of options) {
    if (
      option.kind === "quantity" &&
      option.catalogCode === undefined &&
      option.measureId === undefined
    ) {
      throw new Error(
        `${relPath}: option ${option.id} is quantity with neither a catalogCode nor a measureId`,
      );
    }
    if (
      option.catalogCode !== undefined &&
      index[option.catalogCode] === undefined
    ) {
      throw new Error(
        `${relPath}: option ${option.id} references missing or non-public catalog code ${option.catalogCode}`,
      );
    }
  }
  for (const step of branch.steps) {
    const prompt = step.prompt;
    if (prompt !== undefined && index[prompt.yesAddsLineOf] === undefined) {
      throw new Error(
        `${relPath}: prompt ${prompt.id} references missing or non-public catalog code ${prompt.yesAddsLineOf}`,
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
