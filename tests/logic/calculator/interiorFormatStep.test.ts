/**
 * @file interior format step content and estimate surcharges.
 */

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseFlow } from "../../../src/logic/calculator/parseFlow";
import {
  buildCalculatorCatalog,
  buildCalculatorDisplayLabels,
} from "../../../src/logic/calculator/buildCalculatorCatalog";
import type { PricingCatalog } from "../../../src/logic/shared/pricingTypes";
import { loadPricingDisplayLabels } from "../../../src/logic/shared/loadPricingDisplayLabels";
import { estimateFlow } from "../../../src/contracts/calculator/estimateFlow";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";

function loadCatalog() {
  const raw = JSON.parse(
    readFileSync("content/site/list-of-prices.json", "utf8"),
  ) as PricingCatalog;
  return buildCalculatorCatalog(raw);
}

describe("interior format step", () => {
  const catalog = loadCatalog();
  const labels = buildCalculatorDisplayLabels(loadPricingDisplayLabels());
  const flow = parseFlow(
    JSON.parse(readFileSync("content/calculator/interior.json", "utf8")),
    catalog,
  );
  const step = flow.steps.find((entry) => entry.id === "formatAndArea");

  it("adds substrate options on preparation step", () => {
    const prep = flow.steps.find((entry) => entry.id === "preparation");
    const substrate = prep?.groups.find((group) => group.id === "substrate");
    expect(substrate?.options).toHaveLength(6);
    expect(substrate?.options.map((option) => option.id)).toContain("gkP11");
    expect(prep?.nudgeGroups).toBeUndefined();
  });

  it("uses quantity tile formats and laying pattern nudge", () => {
    expect(step?.requiredGroups).toEqual([]);
    expect(step?.nudgeGroups?.map((entry) => entry.groupId)).toEqual([
      "tileFormat",
      "layingPattern",
    ]);
    const tile = step?.groups.find((group) => group.id === "tileFormat");
    expect(
      tile?.options.filter((option) => option.kind === "quantity"),
    ).toHaveLength(5);
    expect(tile?.options.map((option) => option.id)).toContain("formatT09");
  });

  it("applies +20% labor on diagonal pattern", () => {
    const answers = emptyFlowAnswers();
    answers.selected["tileFormat"] = ["formatT04"];
    answers.quantities["formatT04"] = 10;
    answers.selected["layingPattern"] = ["layDiagonal"];

    const estimate = estimateFlow(flow, catalog, labels, answers);
    const line = estimate.lines.find((row) => row.id === "formatT04");
    expect(line?.amountMinor).toBe(Math.round(3500 * 10 * 1.2));
  });
});
