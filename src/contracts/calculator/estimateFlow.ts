/**
 * @file pure offer estimate from flow answers (O1–O5, O11).
 * @see ../../../../UI-LOGIC-DATA.md
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition } from "./flow";
import { coerceExclusiveGroupSelections } from "./groupSelection";
import { collectEstimateLines } from "./estimateFlowCollect";
import { buildMeasures, resolveLastStepIndex } from "./estimateFlowNavigation";
import { buildEstimateResult } from "./estimateFlowTotals";

import type { CalculatorCatalog } from "./catalog";
import type { CalculatorDisplayLabels, Estimate } from "./estimateFlowTypes";

/**
 * Estimates labor lines from flow answers.
 *
 * @param flow - Parsed flow.
 * @param catalog - Catalog snapshot.
 * @param labels - Display labels.
 * @param answers - Current answers.
 * @returns Pure estimate with from-total and after-visit count.
 */
export function estimateFlow(
  flow: FlowDefinition,
  catalog: CalculatorCatalog,
  labels: CalculatorDisplayLabels,
  answers: FlowAnswers,
): Estimate {
  const normalized = coerceExclusiveGroupSelections(flow, answers);
  const measures = buildMeasures(flow, normalized);
  const lastStepIndex = resolveLastStepIndex(flow, normalized);
  const lines = collectEstimateLines({
    flow,
    catalog,
    labels,
    answers: normalized,
    measures,
    lastStepIndex,
  });
  return buildEstimateResult(lines, labels);
}
