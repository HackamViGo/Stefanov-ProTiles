/**
 * @file estimateFlow pure function tests.
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import { estimateFlow } from "../../../src/contracts/calculator/estimateFlow";
import { parseFlow } from "../../../src/site/calculator/parseFlow";
import {
  buildCalculatorCatalog,
  buildCalculatorDisplayLabels,
} from "../../../src/site/calculator/buildCalculatorCatalog";
import type { PricingCatalog } from "../../../src/site/pricing/pricingTypes";
import type { PricingDisplayLabels } from "../../../src/site/pricing/pricingDisplayLabels";

function loadCatalog(): ReturnType<typeof buildCalculatorCatalog> {
  const raw = JSON.parse(
    readFileSync("content/list-of-prices.json", "utf8"),
  ) as PricingCatalog;
  return buildCalculatorCatalog(raw);
}

function loadLabels(): ReturnType<typeof buildCalculatorDisplayLabels> {
  const raw = JSON.parse(
    readFileSync("content/pricing-display-labels.json", "utf8"),
  ) as PricingDisplayLabels;
  return buildCalculatorDisplayLabels(raw);
}

describe("estimateFlow bathroom", () => {
  const catalog = loadCatalog();
  const labels = loadLabels();
  const flowRaw: unknown = JSON.parse(
    readFileSync("content/calculator/bathroom.json", "utf8"),
  );
  const flow = parseFlow(flowRaw, catalog);

  it("starts with no total", () => {
    const estimate = estimateFlow(flow, catalog, labels, emptyFlowAnswers());
    expect(estimate.totalLabelBg).toBeUndefined();
    expect(estimate.lines).toHaveLength(0);
  });

  it("adds package line for B01", () => {
    const answers = emptyFlowAnswers();
    answers.selected["developedBand"] = ["bandSmall"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(estimate.totalMinor).toBe(125_000);
    expect(estimate.lines.some((line) => line.id === "bandSmall")).toBe(true);
    const bandLine = estimate.lines.find((line) => line.id === "bandSmall");
    expect(bandLine?.noteBg).toBe("15 m²");
  });

  it("exposes band measureValue as area measure", () => {
    const answers = emptyFlowAnswers();
    answers.selected["developedBand"] = ["bandMedium"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(estimate.lines.find((line) => line.id === "bandMedium")?.noteBg).toBe(
      "25 m²",
    );
  });

  it("adds debris R05 line after prompt yes", () => {
    const answers = emptyFlowAnswers();
    answers.selected["demolitionItems"] = ["demolishWalls"];
    answers.quantities["demolishWalls"] = 4;
    answers.prompts["debris"] = "yes";
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const debris = estimate.lines.find((line) => line.id === "prompt-debris");
    expect(debris?.badge).toBe("inspection");
  });

  it("adds B08 package at 2000 EUR", () => {
    const answers = emptyFlowAnswers();
    answers.selected["developedBand"] = ["bandLarge"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    expect(estimate.totalMinor).toBe(200_000);
  });

  it("adds inspection line for bandOther (B07)", () => {
    const answers = emptyFlowAnswers();
    answers.selected["developedBand"] = ["bandOther"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const line = estimate.lines.find((entry) => entry.id === "bandOther");
    expect(line?.badge).toBe("inspection");
    expect(estimate.totalMinor).toBe(0);
  });

  it("adds inspection escape on developed area unknown", () => {
    const answers = emptyFlowAnswers();
    answers.escapes = ["areaUnknown"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const escapeLine = estimate.lines.find((line) => line.id === "areaUnknown");
    expect(escapeLine?.badge).toBe("inspection");
  });

  it("adds inspection escape line", () => {
    const answers = emptyFlowAnswers();
    answers.escapes = ["demolitionUnknown"];
    const estimate = estimateFlow(flow, catalog, labels, answers);
    const escapeLine = estimate.lines.find((line) => line.id === "demolitionUnknown");
    expect(escapeLine?.badge).toBe("inspection");
    expect(escapeLine?.group).toBe("after");
  });
});
