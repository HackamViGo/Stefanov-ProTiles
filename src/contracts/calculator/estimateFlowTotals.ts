/**
 * @file estimate total aggregation from collected lines.
 */

import { formatMinorEur } from "./formatMinorEur";
import type {
  CalculatorDisplayLabels,
  Estimate,
  EstimateLine,
} from "./estimateFlowTypes";

/**
 * Computes total minor units, counting lines, and after-visit count.
 */
function summarizeEstimateLines(lines: EstimateLine[]): {
  totalMinor: number;
  counting: number;
  afterVisitCount: number;
} {
  let totalMinor = 0;
  let counting = 0;
  let afterVisitCount = 0;
  for (const line of lines) {
    if (line.amountMinor !== undefined && line.amountMinor > 0) {
      totalMinor += line.amountMinor;
      counting += 1;
    }
    if (line.group === "after") {
      afterVisitCount += 1;
    }
  }
  return { totalMinor, counting, afterVisitCount };
}

/**
 * Builds the estimate result from collected lines.
 *
 * @param lines - Collected estimate lines.
 * @param labels - Display labels for totals.
 * @returns Estimate with optional formatted total label.
 */
export function buildEstimateResult(
  lines: EstimateLine[],
  labels: CalculatorDisplayLabels,
): Estimate {
  const { totalMinor, counting, afterVisitCount } =
    summarizeEstimateLines(lines);
  return {
    lines,
    totalMinor,
    afterVisitCount,
    ...(counting > 0
      ? {
          totalLabelBg: `${labels.catalog.prefixFrom}${formatMinorEur(totalMinor)}`,
        }
      : {}),
  };
}
