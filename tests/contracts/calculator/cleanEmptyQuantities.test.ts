/**
 * @file I10 empty quantity un-mark.
 */

import { describe, expect, it } from "vitest";
import { cleanEmptyQuantitySelections } from "../../../src/contracts/calculator/cleanEmptyQuantities";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import { dualQuantityDemolitionStep, makeFlow } from "./fixtures";

const flow = makeFlow([dualQuantityDemolitionStep()]);

describe("cleanEmptyQuantitySelections", () => {
  it("keeps filled cards and the card being opened", () => {
    const answers = emptyFlowAnswers();
    answers.selected["g"] = ["a", "b"];
    answers.quantities["a"] = 5;
    const next = cleanEmptyQuantitySelections(flow, answers, "b");
    expect(next.selected["g"]).toEqual(["a", "b"]);
  });

  it("drops other empty marks when opening a new quantity card", () => {
    const answers = emptyFlowAnswers();
    answers.selected["g"] = ["a"];
    const next = cleanEmptyQuantitySelections(flow, answers, "b");
    expect(next.selected["g"]).toEqual([]);
  });
});
