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
