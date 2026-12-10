/**
 * @file cross-step measure registry (SPEC C4.1-4).
 */

import { describe, expect, it } from "vitest";

import { setQuantity } from "@/contracts/calculator/answers";
import {
  buildMeasuresFromCommits,
  buildSummaryViewModel,
} from "@/contracts/calculator/summary";

import { buildCatalogIndex } from "@/contracts/calculator/catalog";
import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";

import { loadInteriorBranch } from "../../content/loadCalculatorContent";
import { pricingDisplayLabelsFixture as labels } from "../../helpers/pricingFixtures";

const branch = loadInteriorBranch();
const index = buildCatalogIndex(loadPricingCatalog());

// spec: C4.1-4
describe("buildMeasuresFromCommits", () => {
  it("exposes tile format area to later quantityFrom rows", () => {
    const formatStep = branch.steps.find((step) => step.id === "formatAndArea");
    const prepStep = branch.steps.find((step) => step.id === "preparation");
    if (formatStep === undefined || prepStep === undefined) {
      throw new Error("missing steps");
    }
    const tileGroup = formatStep.groups.find((g) => g.id === "tileFormat");
    const formatT03 = tileGroup?.options.find((o) => o.id === "formatT03");
    const substrateGroup = prepStep.groups.find((g) => g.id === "substrate");
    const primer = substrateGroup?.options.find((o) => o.id === "selfLevelP09");
    if (
      tileGroup === undefined ||
      formatT03 === undefined ||
      substrateGroup === undefined ||
      primer === undefined
    ) {
      throw new Error("missing options");
    }
    const formatAnswers = setQuantity({
      step: formatStep,
      optionId: formatT03.id,
      group: tileGroup,
      value: 12,
      prev: {
        selected: { tileFormat: [formatT03.id] },
        quantities: {},
        measures: {},
      },
    });
    const committed = {
      formatAndArea: formatAnswers,
      preparation: {
        selected: { substrate: [primer.id] },
        quantities: {},
        measures: {},
      },
    };
    const measures = buildMeasuresFromCommits({ branch, committed });
    expect(measures["area"]).toBe(12);
    const view = buildSummaryViewModel({
      branch,
      visibleSteps: branch.steps,
      committed,
      index,
      labels,
    });
    const primerLine = view.lines.find(
      (line) => line.label === index["P09"]?.titleBg,
    );
    expect(primerLine?.roundedMinor).toBe(12000);
  });
});
