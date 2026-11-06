/**
 * @file calculator page view model for the route and client workspace.
 */

import type { CalculatorPageViewModel } from "../../contracts/calculatorPage";
import type { CalculatorCatalogSnapshot } from "../../contracts/calculator/types";
import { assertNonEmptyString } from "../marketing/assertContentStrings";
import { loadPricingCatalog } from "../pricing/loadPricingCatalog";
import { readContentJson } from "../shared/readContentJson";
import { parseBathroomFlow } from "./parseBathroomFlow";

type CalculatorPageData = {
  eyebrow: string;
  title: string;
  lead: string;
  categories: CalculatorPageViewModel["categories"];
  comingSoonBg: string;
};

function readBathroomFlowCopy(): CalculatorPageViewModel["bathroom"] {
  return parseBathroomFlow(readContentJson("content/calculator/bathroom.json"));
}

function readCalculatorPageData(): CalculatorPageData {
  const raw = readContentJson("content/calculator-page.json");
  if (typeof raw !== "object" || raw === null) {
    throw new Error("calculator-page.json must be a JSON object");
  }
  const record = raw as Record<string, unknown>;
  assertNonEmptyString(record["eyebrow"], "calculator-page.json eyebrow");
  assertNonEmptyString(record["title"], "calculator-page.json title");
  assertNonEmptyString(record["lead"], "calculator-page.json lead");
  assertNonEmptyString(
    record["comingSoonBg"],
    "calculator-page.json comingSoonBg",
  );
  if (!Array.isArray(record["categories"])) {
    throw new Error("calculator-page.json categories must be an array");
  }
  return raw as CalculatorPageData;
}

/**
 * Loads the calculator page view model including bathroom workspace copy and catalog snapshot.
 *
 * @returns Hero copy, categories, bathroom flow, and catalog snapshot.
 */
export function loadCalculatorPage(): CalculatorPageViewModel {
  const page = readCalculatorPageData();
  const catalog = loadPricingCatalog();
  const snapshot: CalculatorCatalogSnapshot = {
    tariffVersion: catalog.tariffVersion,
    items: catalog.items,
  };

  return {
    hero: {
      eyebrow: page.eyebrow,
      title: page.title,
      lead: page.lead,
    },
    categories: page.categories,
    comingSoonBg: page.comingSoonBg,
    bathroom: readBathroomFlowCopy(),
    catalog: snapshot,
  };
}
