/**
 * @file loads calculator page data and flow view models.
 */

import type { BranchId } from "../../contracts/calculator/flow";
import type { CalculatorPageViewModel } from "../../contracts/calculator/calculatorPage";
import { readContentJson } from "../shared/readContentJson";
import { loadPricingCatalog } from "../shared/loadPricingCatalog";
import { loadPricingDisplayLabels } from "../shared/loadPricingDisplayLabels";
import { parseFlow } from "./parseFlow";
import {
  buildCalculatorCatalog,
  buildCalculatorDisplayLabels,
} from "./buildCalculatorCatalog";
import { buildFlowViewModel } from "./buildFlowViewModel";
import { readPublicContactInfo } from "../contacts/readPublicContact";
import { parseCalculatorPageCopy } from "./parseCalculatorPageCopy";

const BRANCHES: BranchId[] = ["bathroom", "interior", "exterior", "staircase"];

/**
 * Loads calculator page view model for the template.
 *
 * @returns Calculator page props.
 */
export function loadCalculatorPage(): CalculatorPageViewModel {
  const copy = parseCalculatorPageCopy(
    readContentJson("content/calculator/calculator-page.json"),
  );
  const pricingCatalog = loadPricingCatalog();
  const calculatorCatalog = buildCalculatorCatalog(pricingCatalog);
  const pricingLabels = loadPricingDisplayLabels();
  const calculatorLabels = buildCalculatorDisplayLabels(pricingLabels);
  const flows = {} as Record<BranchId, ReturnType<typeof buildFlowViewModel>>;
  const flowDefinitions = {} as Record<BranchId, ReturnType<typeof parseFlow>>;
  for (const branch of BRANCHES) {
    const raw = readContentJson(`content/calculator/${branch}.json`);
    const flow = parseFlow(raw, calculatorCatalog);
    flowDefinitions[branch] = flow;
    flows[branch] = buildFlowViewModel(
      flow,
      calculatorCatalog,
      calculatorLabels,
      pricingLabels,
    );
  }
  const contactPhone = readPublicContactInfo().phone;
  return {
    copy,
    flows,
    flowDefinitions,
    catalog: calculatorCatalog,
    displayLabels: calculatorLabels,
    contactPhone,
  };
}
