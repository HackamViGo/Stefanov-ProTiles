/**
 * @file shared bathroom flow + catalog fixtures for site calculator tests.
 */

import { readFileSync } from "node:fs";
import type { FlowAnswers } from "../../../src/contracts/calculator/answers";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import {
  buildCalculatorCatalog,
  buildCalculatorDisplayLabels,
} from "../../../src/site/calculator/buildCalculatorCatalog";
import { parseFlow } from "../../../src/site/calculator/parseFlow";
import type { PricingCatalog } from "../../../src/site/pricing/pricingTypes";
import { loadPricingDisplayLabels } from "../../../src/site/pricing/loadPricingDisplayLabels";

/**
 * Loads parsed bathroom flow with production catalog and display labels.
 *
 * @returns Harness for site-level bathroom calculator tests.
 */
export function loadBathroomHarness() {
  const catalog = buildCalculatorCatalog(
    JSON.parse(
      readFileSync("content/site/list-of-prices.json", "utf8"),
    ) as PricingCatalog,
  );
  const pricingLabels = loadPricingDisplayLabels();
  const labels = buildCalculatorDisplayLabels(pricingLabels);
  const flow = parseFlow(
    JSON.parse(
      readFileSync("content/calculator/bathroom.json", "utf8"),
    ) as unknown,
    catalog,
  );
  return { flow, catalog, labels, pricingLabels };
}

/** Return type of {@link loadBathroomHarness}. */
export type BathroomHarness = ReturnType<typeof loadBathroomHarness>;

/**
 * Returns mutable empty answers for bathroom scenarios.
 *
 * @returns Fresh `FlowAnswers` object.
 */
export function bathroomAnswers(): FlowAnswers {
  return emptyFlowAnswers();
}
