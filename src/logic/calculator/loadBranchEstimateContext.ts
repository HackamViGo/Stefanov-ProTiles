/**
 * @file shared catalog, labels, and flow load for branch estimates.
 * @see ../../../../UI-LOGIC-DATA.md
 */

import type { BranchId, FlowDefinition } from "../../contracts/calculator/flow";
import type {
  CalculatorCatalog,
  CalculatorDisplayLabels,
} from "../../contracts/calculator/catalog";
import { readContentJson } from "../shared/readContentJson";
import { loadPricingCatalog } from "../shared/loadPricingCatalog";
import { loadPricingDisplayLabels } from "../shared/loadPricingDisplayLabels";
import {
  buildCalculatorCatalog,
  buildCalculatorDisplayLabels,
} from "./buildCalculatorCatalog";
import { parseFlow } from "./parseFlow";

/**
 * Loads pricing catalog, display labels, and parsed flow for one branch.
 *
 * @param branchId - Calculator branch id.
 * @returns Catalog, labels, and flow definition for estimate engines.
 */
export function loadBranchEstimateContext(branchId: BranchId): {
  catalog: CalculatorCatalog;
  labels: CalculatorDisplayLabels;
  flow: FlowDefinition;
} {
  const catalog = buildCalculatorCatalog(loadPricingCatalog());
  const labels = buildCalculatorDisplayLabels(loadPricingDisplayLabels());
  const raw = readContentJson(`content/calculator/${branchId}.json`);
  const flow = parseFlow(raw, catalog);
  return { catalog, labels, flow };
}
