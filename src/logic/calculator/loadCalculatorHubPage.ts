/**
 * @file loads calculator hub page data (SPEC C1-2, C10-1).
 */

import { parseCalculatorPage } from "../../contracts/calculator/calculatorPageSchema";
import { readContentJson } from "../shared/readContentJson";
import { loadPricingCatalog } from "../pricing/loadPricingCatalog";

const HUB_PATH = "content/calculator/calculator-page.json";

/**
 * Loads hub JSON and tariff version for PickerTemplate.
 *
 * @returns Hub copy and tariff version.
 */
export function loadCalculatorHubPage(): {
  page: ReturnType<typeof parseCalculatorPage>;
  tariffVersion: string;
} {
  const page = parseCalculatorPage(readContentJson(HUB_PATH));
  const catalog = loadPricingCatalog();
  return {
    page,
    tariffVersion: catalog.tariffVersion,
  };
}
