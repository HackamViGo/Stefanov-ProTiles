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
import type { FlowDefinition } from "../../../src/contracts/calculator/flow";
import {
  clearsGroupDemolitionStep,
  demolitionClearsGroupOptions,
  makeFlow,
} from "./fixtures";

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
    const flow = makeFlow([clearsGroupDemolitionStep()]);

    expect(clearsGroupOptionIds(flow, 0, "demolition")).toEqual([
      "demolitionNone",
    ]);
  });

  it("omits quantity keys for the group", () => {
    const options = demolitionClearsGroupOptions();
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
