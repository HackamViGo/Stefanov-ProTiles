/**
 * @file interior format step content and estimate surcharges.
 */

import { describe, expect, it } from "vitest";
import { estimateFlow } from "../../../src/contracts/calculator/estimateFlow";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import { loadInteriorHarness } from "./bathroomFlowHarness";

describe("interior format step", () => {
  const { catalog, flow, labels } = loadInteriorHarness();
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
    expect(line?.priceLabelBg).toBe("420 €");
    expect(line?.noteBg).toBe("10 m² × 42 € / m²");
    expect(estimate.totalMinor).toBe(42_000);
    expect(estimate.totalLabelBg).toBe("от 420 €");
  });
});
