"use server";

/**
 * @file UI-LOGIC-DATA.md — server door for bathroom estimate Logic (no fs in the client bundle).
 */

import { buildBathroomCalculatorInput } from "../../contracts/calculator/bathroomFlow";
import type { BathroomEstimateCopy } from "../../contracts/calculator/bathroomFlowCopy";
import type {
  BathroomEstimateDisplay,
  BathroomFlowAnswers,
  CalculatorCatalogSnapshot,
} from "../../contracts/calculator/types";
import { calculateBathroomEstimate } from "../../site/calculator/calculateBathroomEstimate";
import { formatPricingEstimateDisplay } from "../../site/calculator/formatEstimateDisplay";

/**
 * Computes formatted estimate rows for the bathroom summary step.
 */
export async function fetchBathroomEstimateDisplay(
  catalog: CalculatorCatalogSnapshot,
  answers: BathroomFlowAnswers,
  estimateCopy: BathroomEstimateCopy,
): Promise<BathroomEstimateDisplay> {
  await Promise.resolve();
  const input = buildBathroomCalculatorInput(answers);
  const estimate = calculateBathroomEstimate(catalog, input, estimateCopy);
  return formatPricingEstimateDisplay(estimate);
}
