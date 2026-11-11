/**
 * @file step group satisfaction for calculator navigation.
 */

import { describe, expect, it } from "vitest";
import { isGroupSatisfied } from "../../../src/contracts/calculator/stepGroupSatisfaction";
import type { GroupDefinition } from "../../../src/contracts/calculator/flow";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";

describe("isGroupSatisfied", () => {
  const exclusiveQuantity: GroupDefinition = {
    id: "tileFormat",
    mode: "exclusive",
    options: [
      {
        id: "formatT03",
        kind: "quantity",
        titleBg: "A",
        catalogCode: "T03",
        unit: "m2",
      },
      {
        id: "formatT04",
        kind: "quantity",
        titleBg: "B",
        catalogCode: "T04",
        unit: "m2",
      },
    ],
  };

  it("requires a positive quantity for exclusive quantity groups", () => {
    const answers = emptyFlowAnswers();
    answers.selected["tileFormat"] = ["formatT03"];
    expect(isGroupSatisfied(exclusiveQuantity, answers)).toBe(false);
    answers.quantities["formatT03"] = 12;
    expect(isGroupSatisfied(exclusiveQuantity, answers)).toBe(true);
  });

  it("accepts any positive quantity in multiple groups", () => {
    const multiple: GroupDefinition = {
      id: "demolition",
      mode: "multiple",
      options: [
        {
          id: "demolishWalls",
          kind: "quantity",
          titleBg: "Walls",
          catalogCode: "R01",
          unit: "m2",
        },
      ],
    };
    const answers = emptyFlowAnswers();
    answers.selected["demolition"] = ["demolishWalls"];
    expect(isGroupSatisfied(multiple, answers)).toBe(false);
    answers.quantities["demolishWalls"] = 3;
    expect(isGroupSatisfied(multiple, answers)).toBe(true);
  });

  it("returns false when nothing is selected", () => {
    expect(isGroupSatisfied(exclusiveQuantity, emptyFlowAnswers())).toBe(false);
  });

  it("requires every quantity when requireEveryQuantity is set", () => {
    const measures: GroupDefinition = {
      id: "measures",
      mode: "multiple",
      requireEveryQuantity: true,
      options: [
        {
          id: "treadCount",
          kind: "quantity",
          titleBg: "Count",
          unit: "item",
          measureId: "treadCount",
        },
        {
          id: "treadWidth",
          kind: "quantity",
          titleBg: "Width",
          unit: "cm",
          measureId: "treadWidth",
        },
      ],
    };
    const answers = emptyFlowAnswers();
    answers.selected["measures"] = ["treadCount", "treadWidth"];
    answers.quantities["treadCount"] = 10;
    expect(isGroupSatisfied(measures, answers)).toBe(false);
    answers.quantities["treadWidth"] = 80;
    expect(isGroupSatisfied(measures, answers)).toBe(true);
  });
});
