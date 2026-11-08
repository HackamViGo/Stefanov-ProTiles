/**
 * @file groupSelection helper tests.
 */

import { describe, expect, it } from "vitest";
import {
  applyCalculatorGroupSelect,
  clearsGroupOptionIds,
  coerceExclusiveGroupSelections,
  omitGroupQuantities,
} from "../../../src/contracts/calculator/groupSelection";
import type { FlowAnswers } from "../../../src/contracts/calculator/answers";
import type {
  FlowDefinition,
  OptionDefinition,
} from "../../../src/contracts/calculator/flow";
import { makeFlow } from "./fixtures";

const exclusiveGroutStep = (): FlowDefinition["steps"][number] => ({
  id: "tilesAndGrout",
  questionBg: "Q",
  advance: "manual",
  requiredGroups: [],
  groups: [
    {
      id: "grout",
      mode: "exclusive",
      options: [
        { id: "groutCement", kind: "choice", titleBg: "Cement" },
        { id: "groutEpoxy", kind: "choice", titleBg: "Epoxy" },
      ],
    },
  ],
});

describe("groupSelection", () => {
  it("lists clearsGroup option ids in a group", () => {
    const flow: FlowDefinition = {
      id: "interior",
      titleBg: "T",
      finalBg: {
        titleBg: "F",
        inquiryCtaBg: "C",
        offerTitleBg: "O",
        emptyOfferBg: "E",
        includedGroupBg: "I",
        afterVisitGroupBg: "A",
        totalLabelBg: "T",
        disclaimerBg: "D",
        restartBg: "R",
        eyebrowBg: "B",
        photosHintBg: "P",
        priorityOfferBg: "priority",
      },
      steps: [
        {
          id: "s1",
          questionBg: "Q",
          advance: "manual" as const,
          requiredGroups: [],
          groups: [
            {
              id: "demolition",
              mode: "multiple" as const,
              options: [
                {
                  id: "demolishWalls",
                  kind: "quantity",
                  titleBg: "W",
                  catalogCode: "R01",
                  unit: "m2",
                },
                {
                  id: "demolitionNone",
                  kind: "choice",
                  titleBg: "None",
                  clearsGroup: true,
                },
              ],
            },
          ],
        },
      ],
    };

    expect(clearsGroupOptionIds(flow, 0, "demolition")).toEqual([
      "demolitionNone",
    ]);
  });

  it("omits quantity keys for the group", () => {
    const options: OptionDefinition[] = [
      {
        id: "demolishWalls",
        kind: "quantity",
        titleBg: "W",
        catalogCode: "R01",
        unit: "m2",
      },
      {
        id: "demolitionNone",
        kind: "choice",
        titleBg: "None",
        clearsGroup: true,
      },
    ];
    const result = omitGroupQuantities(options, {
      demolishWalls: 4,
    });
    expect(result).toEqual({});
  });

  it("exclusive select replaces the prior pick in the same group", () => {
    const flow = makeFlow([exclusiveGroutStep()]);
    const prev: FlowAnswers = {
      selected: { grout: ["groutCement"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    const next = applyCalculatorGroupSelect({
      flow,
      stepIndex: 0,
      groupId: "grout",
      optionId: "groutEpoxy",
      exclusive: true,
      prev,
    });
    expect(next.selected["grout"]).toEqual(["groutEpoxy"]);
  });

  it("coerces duplicate exclusive picks to the last selection", () => {
    const flow = makeFlow([exclusiveGroutStep()]);
    const answers: FlowAnswers = {
      selected: { grout: ["groutCement", "groutEpoxy"] },
      quantities: {},
      escapes: [],
      prompts: {},
    };
    expect(
      coerceExclusiveGroupSelections(flow, answers).selected["grout"],
    ).toEqual(["groutEpoxy"]);
  });
});
