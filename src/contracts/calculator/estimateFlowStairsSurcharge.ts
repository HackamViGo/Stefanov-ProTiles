/**
 * @file stair shape percent surcharge lines (P13).
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition } from "./flow";
import type { CalculatorCatalog, StairsPricingRules } from "./catalog";
import { findInFlowStepGroups } from "./estimateFlowNavigation";
import { formatMinorEur } from "./formatMinorEur";
import type {
  CalculatorDisplayLabels,
  EstimateLine,
} from "./estimateFlowTypes";

type ShapeKey = keyof StairsPricingRules["shapeSurchargePercent"];

const shapeOptionIds: Record<string, ShapeKey> = {
  straight: "straight",
  curved: "curved",
  spiral: "spiral",
};

function shapeSelectionFromGroup(
  group: FlowDefinition["steps"][number]["groups"][number],
  stepIndex: number,
  answers: FlowAnswers,
): { shapeKey: ShapeKey; stepIndex: number; labelBg: string } | undefined {
  if (group.id !== "shape") {
    return undefined;
  }
  for (const optionId of answers.selected[group.id] ?? []) {
    const shapeKey = shapeOptionIds[optionId];
    if (shapeKey === undefined || shapeKey === "straight") {
      continue;
    }
    const option = group.options.find((row) => row.id === optionId);
    return {
      shapeKey,
      stepIndex,
      labelBg: option?.titleBg ?? optionId,
    };
  }
  return undefined;
}

function findStairShapeSelection(
  flow: FlowDefinition,
  answers: FlowAnswers,
): { shapeKey: ShapeKey; stepIndex: number; labelBg: string } | undefined {
  let found:
    { shapeKey: ShapeKey; stepIndex: number; labelBg: string } | undefined;
  findInFlowStepGroups(flow, (group, stepIndex) => {
    const picked = shapeSelectionFromGroup(group, stepIndex, answers);
    if (picked !== undefined) {
      found = picked;
      return true;
    }
    return false;
  });
  return found;
}

/** Inputs for appending stair shape surcharge lines. */
export type AppendStairShapeSurchargeInput = {
  /** Materialized offer lines to append to. */
  lines: EstimateLine[];
  /** Active branch flow definition. */
  flow: FlowDefinition;
  /** Current user selections. */
  answers: FlowAnswers;
  /** Pricing catalog including stair rules. */
  catalog: CalculatorCatalog;
  /** Display labels for formatted amounts. */
  labels: CalculatorDisplayLabels;
};

/**
 * Appends a percent surcharge line after the stair tread total when applicable.
 *
 * @param input - Lines, flow, answers, catalog, and labels.
 */
export function appendStairShapeSurchargeLines(
  input: AppendStairShapeSurchargeInput,
): void {
  const { lines, flow, answers, catalog, labels } = input;
  const rules = catalog.stairs;
  if (rules === undefined) {
    return;
  }
  const treadLine = lines.find(
    (line) =>
      line.amountMinor !== undefined &&
      (line.id === "tile" || line.id === "stone"),
  );
  if (treadLine?.amountMinor === undefined || treadLine.amountMinor <= 0) {
    return;
  }
  const shape = findStairShapeSelection(flow, answers);
  if (shape === undefined) {
    return;
  }
  const percent = rules.shapeSurchargePercent[shape.shapeKey];
  if (percent <= 0) {
    return;
  }
  const amountMinor = Math.round((treadLine.amountMinor * percent) / 100);
  if (amountMinor <= 0) {
    return;
  }
  lines.push({
    id: `shapeSurcharge-${shape.shapeKey}`,
    labelBg: shape.labelBg,
    noteBg: labels.units.percent,
    amountMinor,
    priceLabelBg: formatMinorEur(amountMinor),
    group: "included",
    stepIndex: shape.stepIndex,
  });
}
