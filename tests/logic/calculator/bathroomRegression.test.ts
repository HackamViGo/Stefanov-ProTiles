/** @file Bathroom calculator QA regressions — add failing tests before production fixes (TDD). */

import { describe, expect, it } from "vitest";
import { estimateFlow } from "../../../src/contracts/calculator/estimateFlow";
import { finalOfferEmptyMessageBg } from "../../../src/contracts/calculator/finalOfferEmptyMessage";
import { resolveLastStepIndex } from "../../../src/contracts/calculator/estimateFlowNavigation";
import { buildFlowViewModel } from "../../../src/logic/calculator/buildFlowViewModel";
import {
  bathroomAnswers,
  bathroomMediumBandGroutAnswers,
  loadBathroomHarness,
  type BathroomHarness,
  withBathroomAnswers,
} from "./bathroomFlowHarness";

function expectEstimateExcludesF01Label(
  estimate: ReturnType<typeof estimateFlow>,
  catalog: BathroomHarness["catalog"],
): void {
  const f01Title = catalog.itemsByCode["F01"]?.titleBg;
  expect(f01Title).toBeDefined();
  expect(estimate.lines.some((line) => line.labelBg === f01Title)).toBe(false);
}

describe("bathroom estimate regressions", () => {
  const { flow, catalog, labels } = loadBathroomHarness();

  it("bandOther shows priority empty copy instead of default empty-offer text", () => {
    const answers = bathroomAnswers();
    answers.selected["developedBand"] = ["bandOther"];
    expect(
      finalOfferEmptyMessageBg({
        flow,
        answers,
        showEmptySlot: true,
        emptyOfferBg: flow.finalBg.emptyOfferBg,
        priorityOfferBg: flow.finalBg.priorityOfferBg,
      }),
    ).toBe(flow.finalBg.priorityOfferBg);
  });

  it("bandOther (routesToFinal) caps the offer at step 1 — no demolition lines", () => {
    const answers = withBathroomAnswers((draft) => {
      draft.selected["developedBand"] = ["bandOther"];
      draft.selected["demolitionItems"] = ["demolishWalls"];
      draft.quantities["demolishWalls"] = 8;
    });

    expect(resolveLastStepIndex(flow, answers)).toBe(0);
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(
      estimate.lines.find((line) => line.id === "demolishWalls"),
    ).toBeUndefined();
    expect(estimate.lines.some((line) => line.id === "bandOther")).toBe(true);
  });

  it("cement grout never adds F01; premium tile still priced", () => {
    const answers = bathroomMediumBandGroutAnswers(
      ["groutCement"],
      "format60x120",
    );
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(catalog.itemsByCode["F01"]?.titleBg).toBeDefined();
    expectEstimateExcludesF01Label(estimate, catalog);
    expect(estimate.lines.some((line) => line.id === "groutCement")).toBe(
      false,
    );
    expect(estimate.lines.some((line) => line.id === "format60x120")).toBe(
      true,
    );
  });

  it("epoxy grout adds F02 with band area note", () => {
    const answers = bathroomMediumBandGroutAnswers(["groutEpoxy"]);
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const epoxy = estimate.lines.find((line) => line.id === "groutEpoxy");
    expect(epoxy).toBeDefined();
    expect(epoxy?.noteBg).toBe("25 m² × 16 € / m²");
  });

  it("coerces duplicate exclusive grout to last pick in the estimate", () => {
    const answers = bathroomMediumBandGroutAnswers([
      "groutCement",
      "groutEpoxy",
    ]);
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expectEstimateExcludesF01Label(estimate, catalog);
    expect(
      estimate.lines.filter((line) => line.id === "groutEpoxy"),
    ).toHaveLength(1);
  });
});

describe("bathroom option card regressions", () => {
  const { flow, catalog, labels, pricingLabels } = loadBathroomHarness();
  const view = buildFlowViewModel(flow, catalog, labels, pricingLabels);

  it("formatStandard and groutCement show included badge from offerBadges", () => {
    const tilesStep = view.steps.find((step) => step.id === "tilesAndGrout");
    const tileFormat = tilesStep?.groups.find(
      (group) => group.id === "tileFormat",
    );
    const grout = tilesStep?.groups.find((group) => group.id === "grout");
    const standard = tileFormat?.options.find(
      (option) => option.id === "formatStandard",
    );
    const cement = grout?.options.find((option) => option.id === "groutCement");

    expect(standard?.badge).toBe("included");
    expect(standard?.badgeLabelBg).toBe(labels.badges.included);
    expect(cement?.badge).toBe("included");
    expect(cement?.badgeLabelBg).toBe(labels.badges.included);
  });

  it("bandOther exposes routesToFinal on the view model", () => {
    const areaStep = view.steps.find((step) => step.id === "developedArea");
    const other = areaStep?.groups[0]?.options.find(
      (option) => option.id === "bandOther",
    );
    expect(other?.routesToFinal).toBe(true);
  });
});
