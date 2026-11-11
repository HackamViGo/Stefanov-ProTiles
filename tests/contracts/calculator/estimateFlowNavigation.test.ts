/**
 * @file navigation helpers for routesToFinal and auto advance.
 */

import { describe, expect, it } from "vitest";
import type { FlowAnswers } from "../../../src/contracts/calculator/answers";
import {
  buildMeasures,
  resolveAutoStepAdvance,
  resolveLastStepIndex,
  selectionRequestsFinal,
} from "../../../src/contracts/calculator/estimateFlowNavigation";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import { makeFlow } from "./fixtures";

const emptyAnswers = emptyFlowAnswers();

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
      resolveAutoStepAdvance({
        flow: areaStep,
        stepIndex: 0,
        groupId: "developedBand",
        pickedOptionId: "bandOther",
        answers: emptyAnswers,
      }),
    ).toBe("final");
    expect(
      resolveAutoStepAdvance({
        flow: areaStep,
        stepIndex: 0,
        groupId: "developedBand",
        pickedOptionId: "bandMedium",
        answers: emptyAnswers,
      }),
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
    expect(
      resolveAutoStepAdvance({
        flow,
        stepIndex: 0,
        groupId: "developedBand",
        pickedOptionId: "bandOther",
        answers: emptyAnswers,
      }),
    ).toBe("final");
    expect(
      resolveAutoStepAdvance({
        flow,
        stepIndex: 0,
        groupId: "developedBand",
        pickedOptionId: staleWouldReadMedium,
        answers: emptyAnswers,
      }),
    ).toBe("next");
  });

  it("converts cm quantities into meter measures", () => {
    const flow = makeFlow([
      {
        id: "dimensions",
        questionBg: "Q",
        advance: "manual",
        requiredGroups: [],
        groups: [
          {
            id: "measures",
            mode: "multiple",
            options: [
              {
                id: "treadWidth",
                kind: "quantity",
                titleBg: "Width",
                unit: "cm",
                measureId: "treadWidth",
              },
            ],
          },
        ],
      },
    ]);
    const answers: FlowAnswers = {
      selected: {},
      quantities: { treadWidth: 80 },
      escapes: [],
      prompts: {},
    };
    expect(buildMeasures(flow, answers)["treadWidth"]).toBe(0.8);
  });
});
