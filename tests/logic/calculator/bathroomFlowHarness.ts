/**
 * @file shared bathroom flow + catalog fixtures for site calculator tests.
 */

import type { FlowAnswers } from "../../../src/contracts/calculator/answers";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import { buildCalculatorDisplayLabels } from "../../../src/logic/calculator/buildCalculatorCatalog";
import { parseFlow } from "../../../src/logic/calculator/parseFlow";
import { loadPricingDisplayLabels } from "../../../src/logic/shared/loadPricingDisplayLabels";
import {
  loadProductionCalculatorCatalog,
  readCalculatorFlowJson,
} from "./fixtures";

/**
 * Loads parsed bathroom flow with production catalog and display labels.
 *
 * @returns Harness for site-level bathroom calculator tests.
 */
export function loadBathroomHarness() {
  const catalog = loadProductionCalculatorCatalog();
  const pricingLabels = loadPricingDisplayLabels();
  const labels = buildCalculatorDisplayLabels(pricingLabels);
  const flow = parseFlow(
    readCalculatorFlowJson("content/calculator/bathroom.json"),
    catalog,
  );
  return { flow, catalog, labels, pricingLabels };
}

/**
 * Loads parsed interior branch flow with production catalog and labels.
 *
 * @returns Harness for interior format/content tests.
 */
export function loadInteriorHarness() {
  const catalog = loadProductionCalculatorCatalog();
  const labels = buildCalculatorDisplayLabels(loadPricingDisplayLabels());
  const flow = parseFlow(
    readCalculatorFlowJson("content/calculator/interior.json"),
    catalog,
  );
  return { flow, catalog, labels };
}

/** Return type of {@link loadBathroomHarness}. */
export type BathroomHarness = ReturnType<typeof loadBathroomHarness>;

/**
 * Returns mutable empty answers for bathroom scenarios.
 *
 * @returns Fresh `FlowAnswers` object.
 */
export function bathroomAnswers(): FlowAnswers {
  return emptyFlowAnswers();
}

/**
 * Returns fresh answers after an in-place mutation hook.
 *
 * @param mutate - Applies scenario-specific selections to the answers object.
 * @returns Mutated answers instance.
 */
export function withBathroomAnswers(
  mutate: (answers: FlowAnswers) => void,
): FlowAnswers {
  const answers = bathroomAnswers();
  mutate(answers);
  return answers;
}

/**
 * Answers with developed band, tile format, and exclusive grout picks.
 *
 * @param grout - Grout option ids (one or two for coercion tests).
 * @param tileFormat - Tile format option id.
 * @returns Answers for grout regression scenarios.
 */
export function bathroomMediumBandGroutAnswers(
  grout: string[],
  tileFormat = "formatStandard",
): FlowAnswers {
  return withBathroomAnswers((answers) => {
    answers.selected["developedBand"] = ["bandMedium"];
    answers.selected["tileFormat"] = [tileFormat];
    answers.selected["grout"] = grout;
  });
}
