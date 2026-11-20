/**
 * @file estimateFlow pure function tests.
 */

import { describe, expect, it } from "vitest";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import { estimateFlow } from "../../../src/contracts/calculator/estimateFlow";
import {
  bathroomAnswers,
  loadBathroomHarness,
  withBathroomAnswers,
} from "./bathroomFlowHarness";

describe("estimateFlow bathroom", () => {
  const { flow, catalog, labels } = loadBathroomHarness();

  it("starts with no total", () => {
    const estimate = estimateFlow(flow, catalog, labels, emptyFlowAnswers());
    expect(estimate.totalLabelBg).toBeUndefined();
    expect(estimate.lines).toHaveLength(0);
  });

  it("adds package line for B01", () => {
    const answers = bathroomAnswers();
    answers.selected["developedBand"] = ["bandSmall"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(estimate.totalMinor).toBe(125_000);
    expect(estimate.lines.some((line) => line.id === "bandSmall")).toBe(true);
    const bandLine = estimate.lines.find((line) => line.id === "bandSmall");
    expect(bandLine?.noteBg).toBe("15 m²");
  });

  it("exposes band measureValue as area measure", () => {
    const answers = withBathroomAnswers((draft) => {
      draft.selected["developedBand"] = ["bandMedium"];
    });
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(
      estimate.lines.find((line) => line.id === "bandMedium")?.noteBg,
    ).toBe("25 m²");
  });

  it("adds debris R05 line after prompt yes", () => {
    const answers = bathroomAnswers();
    answers.selected["demolitionItems"] = ["demolishWalls"];
    answers.quantities["demolishWalls"] = 4;
    answers.prompts["debris"] = "yes";
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const debris = estimate.lines.find((line) => line.id === "prompt-debris");
    expect(debris?.badge).toBe("inspection");
  });

  it("adds B08 package at 2000 EUR", () => {
    const answers = bathroomAnswers();
    answers.selected["developedBand"] = ["bandLarge"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(estimate.totalMinor).toBe(200_000);
  });

  it("adds inspection line for bandOther (B07)", () => {
    const answers = bathroomAnswers();
    answers.selected["developedBand"] = ["bandOther"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const line = estimate.lines.find((entry) => entry.id === "bandOther");
    expect(line?.badge).toBe("inspection");
    expect(estimate.totalMinor).toBe(0);
  });

  it("adds inspection escape on developed area unknown", () => {
    const answers = bathroomAnswers();
    answers.escapes = ["areaUnknown"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const escapeLine = estimate.lines.find((line) => line.id === "areaUnknown");
    expect(escapeLine?.badge).toBe("inspection");
  });

  it("adds inspection escape line", () => {
    const answers = bathroomAnswers();
    answers.escapes = ["demolitionUnknown"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const escapeLine = estimate.lines.find(
      (line) => line.id === "demolitionUnknown",
    );
    expect(escapeLine?.badge).toBe("inspection");
    expect(escapeLine?.group).toBe("after");
  });
});
