/**
 * @file loads calculator page data and flow view models.
 */

import type { BranchId } from "../../contracts/calculator/flow";
import type { CalculatorPageViewModel } from "../../contracts/calculatorPage";
import { readContentJson } from "../shared/readContentJson";
import { loadPricingCatalog } from "../pricing/loadPricingCatalog";
import { loadPricingDisplayLabels } from "../pricing/loadPricingDisplayLabels";
import { parseFlow } from "./parseFlow";
import {
  buildCalculatorCatalog,
  buildCalculatorDisplayLabels,
} from "./buildCalculatorCatalog";
import { buildFlowViewModel } from "./buildFlowViewModel";

const BRANCHES: BranchId[] = [
  "bathroom",
  "interior",
  "exterior",
  "staircase",
];

function parseCalculatorPageCopy(raw: unknown): CalculatorPageViewModel["copy"] {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("calculator-page.json must be an object");
  }
  const record = raw as Record<string, unknown>;
  const requireString = (key: string): string => {
    const value = record[key];
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error(`calculator-page.json ${key} must be a non-empty string`);
    }
    return value;
  };
  if (!Array.isArray(record["categories"])) {
    throw new Error("calculator-page.json categories must be an array");
  }
  const categories = record["categories"].map((item, index) => {
    if (typeof item !== "object" || item === null) {
      throw new Error(`categories[${String(index)}] must be an object`);
    }
    const row = item as Record<string, unknown>;
    const id = row["id"];
    if (typeof id !== "string" || !BRANCHES.includes(id as BranchId)) {
      throw new Error(`categories[${String(index)}].id is invalid`);
    }
    if (typeof row["titleBg"] !== "string" || row["titleBg"].trim() === "") {
      throw new Error(`categories[${String(index)}].titleBg required`);
    }
    if (
      typeof row["descriptionBg"] !== "string" ||
      row["descriptionBg"].trim() === ""
    ) {
      throw new Error(`categories[${String(index)}].descriptionBg required`);
    }
    return {
      id: id as BranchId,
      titleBg: row["titleBg"],
      descriptionBg: row["descriptionBg"],
    };
  });
  return {
    heroEyebrowBg: requireString("heroEyebrowBg"),
    heroTitleBg: requireString("heroTitleBg"),
    heroLeadBg: requireString("heroLeadBg"),
    pickerLabelBg: requireString("pickerLabelBg"),
    pickerDurationBg: requireString("pickerDurationBg"),
    offerShortcutLabelBg: requireString("offerShortcutLabelBg"),
    offerBarJumpLabelBg: requireString("offerBarJumpLabelBg"),
    offerBarEmptyTotalBg: requireString("offerBarEmptyTotalBg"),
    offerMoreLinesSuffixBg: requireString("offerMoreLinesSuffixBg"),
    freeVisitLabelBg: requireString("freeVisitLabelBg"),
    freeVisitHref: requireString("freeVisitHref"),
    quantityErrorBg: requireString("quantityErrorBg"),
    backLabelBg: requireString("backLabelBg"),
    nextLabelBg: requireString("nextLabelBg"),
    offerJumpLabelBg: requireString("offerJumpLabelBg"),
    stepProgressAnnounceBg: requireString("stepProgressAnnounceBg"),
    categories,
  };
}

/**
 * Loads calculator page view model for the template.
 *
 * @returns Calculator page props.
 */
export function loadCalculatorPage(): CalculatorPageViewModel {
  const copy = parseCalculatorPageCopy(
    readContentJson("content/calculator-page.json"),
  );
  const pricingCatalog = loadPricingCatalog();
  const calculatorCatalog = buildCalculatorCatalog(pricingCatalog);
  const pricingLabels = loadPricingDisplayLabels();
  const calculatorLabels = buildCalculatorDisplayLabels(pricingLabels);
  const flows = {} as Record<BranchId, ReturnType<typeof buildFlowViewModel>>;
  const flowDefinitions = {} as Record<
    BranchId,
    ReturnType<typeof parseFlow>
  >;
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
  return {
    copy,
    flows,
    flowDefinitions,
    catalog: calculatorCatalog,
    displayLabels: calculatorLabels,
  };
}
