/**
 * @file Exposes a server action that formats bathroom calculator pricing for the summary step.
 */
"use server";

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
 *
 * @param catalog - Pricing catalog snapshot loaded on the calculator page.
 * @param answers - User selections from the bathroom flow questionnaire.
 * @param estimateCopy - Localized labels and units for estimate line items.
 * @returns Display-ready estimate rows for the summary UI.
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
