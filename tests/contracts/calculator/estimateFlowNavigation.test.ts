/**
 * @file navigation helpers for routesToFinal and auto advance.
 */

import { describe, expect, it } from "vitest";
import type { FlowAnswers } from "../../../src/contracts/calculator/answers";
import {
  resolveAutoStepAdvance,
  resolveLastStepIndex,
  selectionRequestsFinal,
} from "../../../src/contracts/calculator/estimateFlowNavigation";
import { makeFlow } from "./fixtures";

describe("estimateFlowNavigation", () => {
  const areaStep = makeFlow([
    {
      id: "developedArea",
      questionBg: "Q",
      advance: "auto",
      requiredGroups: [],
      groups: [
        {
          id: "developedBand",
          mode: "exclusive",
          options: [
            {
              id: "bandMedium",
              kind: "choice",
              titleBg: "Standard",
              catalogCode: "B06",
              measureId: "area",
              measureValue: 25,
            },
            {
              id: "bandOther",
              kind: "choice",
              titleBg: "Other",
              catalogCode: "B07",
              routesToFinal: true,
            },
          ],
        },
      ],
    },
    {
      id: "demolition",
      questionBg: "Q2",
      advance: "manual",
      requiredGroups: [],
      groups: [],
    },
  ]);

  it("resolveAutoStepAdvance uses the clicked option, not stale answers", () => {
    expect(
      resolveAutoStepAdvance(areaStep, 0, "developedBand", "bandOther"),
    ).toBe("final");
    expect(
      resolveAutoStepAdvance(areaStep, 0, "developedBand", "bandMedium"),
    ).toBe("next");
  });

  it("selectionRequestsFinal is true when bandOther is selected", () => {
    const answers: FlowAnswers = {
      selected: { developedBand: ["bandOther"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    expect(selectionRequestsFinal(areaStep, answers)).toBe(true);
  });

  it("resolveLastStepIndex caps at step 0 for routesToFinal", () => {
    const answers: FlowAnswers = {
      selected: { developedBand: ["bandOther"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    expect(resolveLastStepIndex(areaStep, answers)).toBe(0);
  });
});

describe("resolveAutoStepAdvance regression", () => {
  it("does not depend on React answer state (stale closure guard)", () => {
    const flow = makeFlow([
      {
        id: "developedArea",
        questionBg: "Q",
        advance: "auto",
        requiredGroups: [],
        groups: [
          {
            id: "developedBand",
            mode: "exclusive",
            options: [
              {
                id: "bandMedium",
                kind: "choice",
                titleBg: "Standard",
              },
              {
                id: "bandOther",
                kind: "choice",
                titleBg: "Other",
                routesToFinal: true,
              },
            ],
          },
        ],
      },
      {
        id: "later",
        questionBg: "Q2",
        advance: "manual",
        requiredGroups: [],
        groups: [],
      },
    ]);

    const staleWouldReadMedium = "bandMedium";
    expect(resolveAutoStepAdvance(flow, 0, "developedBand", "bandOther")).toBe(
      "final",
    );
    expect(
      resolveAutoStepAdvance(flow, 0, "developedBand", staleWouldReadMedium),
    ).toBe("next");
  });
});
