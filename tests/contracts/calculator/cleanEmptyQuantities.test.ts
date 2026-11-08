/**
 * @file I10 empty quantity un-mark.
 */

import { describe, expect, it } from "vitest";
import { cleanEmptyQuantitySelections } from "../../../src/contracts/calculator/cleanEmptyQuantities";
import type { FlowDefinition } from "../../../src/contracts/calculator/flow";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";

const flow: FlowDefinition = {
  id: "bathroom",
  titleBg: "t",
  finalBg: {
    titleBg: "f",
    inquiryCtaBg: "c",
    offerTitleBg: "o",
    emptyOfferBg: "e",
    includedGroupBg: "i",
    afterVisitGroupBg: "a",
    totalLabelBg: "t",
    disclaimerBg: "d",
    restartBg: "r",
    eyebrowBg: "b",
    photosHintBg: "p",
    priorityOfferBg: "priority",
  },
  steps: [
    {
      id: "demolition",
      questionBg: "q",
      advance: "manual",
      requiredGroups: [],
      groups: [
        {
          id: "g",
          mode: "multiple",
          options: [
            {
              id: "a",
              kind: "quantity",
              titleBg: "A",
              catalogCode: "R01",
              unit: "m2",
            },
            {
              id: "b",
              kind: "quantity",
              titleBg: "B",
              catalogCode: "R02",
              unit: "m2",
            },
          ],
        },
      ],
    },
  ],
};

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
