/**
 * @file Loads committed calculator content JSON for content tests.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { parseBranchDocument } from "@/contracts/calculator/branchSchema";
import { parseCalculatorPage } from "@/contracts/calculator/calculatorPageSchema";
import type { BranchDocument } from "@/contracts/calculator/types";

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const bathroomPath = join(root, "content/calculator/bathroom.json");
const hubPath = join(root, "content/calculator/calculator-page.json");

/**
 * Parsed bathroom.json from the repo content tree.
 *
 * @returns Validated bathroom branch document.
 */
export function loadBathroomBranch(): BranchDocument {
  const raw = JSON.parse(readFileSync(bathroomPath, "utf8")) as unknown;
  return parseBranchDocument(raw);
}

/**
 * Parsed calculator-page.json from the repo content tree.
 *
 * @returns Validated hub calculator page document.
 */
export function loadCalculatorHub(): ReturnType<typeof parseCalculatorPage> {
  const raw = JSON.parse(readFileSync(hubPath, "utf8")) as unknown;
  return parseCalculatorPage(raw);
}
