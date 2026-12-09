/**
 * @file builds a golden bathroom hand-off payload via calculator persistence.
 */

import { buildHandoffPayload } from "@/contracts/calculator/persistence";
import { buildSummaryViewModel } from "@/contracts/calculator/summary";
import {
  calculatorCatalogFixture,
  calculatorCatalogIndex,
  tilesMaterialCommitted,
  visibleTilesPath,
} from "./calculatorFixtures";
import { loadPricingDisplayLabels } from "@/logic/pricing/loadPricingDisplayLabels";

const labels = loadPricingDisplayLabels();
const TARIFF = calculatorCatalogFixture().tariffVersion;

/**
 * Golden exterior tiles path payload produced by `buildHandoffPayload`.
 *
 * @returns Valid hand-off payload and its source summary view model.
 * @throws When persistence cannot serialize the golden path.
 */
export function goldenHandoffPayloadFixture() {
  const { branch, visible } = visibleTilesPath();
  const summary = buildSummaryViewModel({
    branch,
    visibleSteps: visible,
    committed: tilesMaterialCommitted(),
    index: calculatorCatalogIndex(),
    labels,
  });
  const payload = buildHandoffPayload({
    branch,
    summary,
    savedAt: 1_700_000_000_000,
    tariffVersion: TARIFF,
  });
  if (payload === undefined) {
    throw new Error("missing hand-off payload");
  }
  return { payload, summary };
}
