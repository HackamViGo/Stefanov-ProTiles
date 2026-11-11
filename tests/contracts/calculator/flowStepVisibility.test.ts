/**
 * @file conditional step visibility for material branches.
 */

import { describe, expect, it } from "vitest";
import { emptyFlowAnswers } from "../../../src/contracts/calculator/answers";
import type { FlowDefinition } from "../../../src/contracts/calculator/flow";
import {
  clearAnswersOnHiddenSteps,
  isStepVisible,
  listVisibleStepIndices,
  resolveAdjacentVisibleStepIndex,
} from "../../../src/contracts/calculator/flowStepVisibility";
import { makeFlow } from "./fixtures";
import { readFileSync } from "node:fs";
import { parseFlow } from "../../../src/logic/calculator/parseFlow";
import { buildCalculatorCatalog } from "../../../src/logic/calculator/buildCalculatorCatalog";
import type { PricingCatalog } from "../../../src/logic/shared/pricingTypes";

const catalog = buildCalculatorCatalog(
  JSON.parse(
    readFileSync("content/site/list-of-prices.json", "utf8"),
  ) as PricingCatalog,
);

function materialPickStep(): FlowDefinition["steps"][number] {
  return {
    id: "material",
    questionBg: "M",
    advance: "manual",
    requiredGroups: [],
    groups: [
      {
        id: "material",
        mode: "exclusive",
        options: [
          { id: "tiles", kind: "choice", titleBg: "T", branchGate: true },
          { id: "stone", kind: "choice", titleBg: "S" },
        ],
      },
    ],
  };
}

function gateStep(
  id: string,
  optionId: string,
  extra?: Partial<FlowDefinition["steps"][number]>,
): FlowDefinition["steps"][number] {
  return {
    id,
    questionBg: id,
    advance: "manual",
    requiredGroups: [],
    groups: [],
    visibleWhen: { groupId: "material", optionIds: [optionId] },
    ...extra,
  };
}

describe("flowStepVisibility", () => {
  it("lists only steps matching material", () => {
    const flow = makeFlow([
      materialPickStep(),
      gateStep("tilesOnly", "tiles"),
      gateStep("stoneOnly", "stone"),
      {
        id: "shared",
        questionBg: "Shared",
        advance: "manual",
        requiredGroups: [],
        groups: [],
      },
    ]);
    const answers = {
      ...emptyFlowAnswers(),
      selected: { material: ["stone"] },
    };
    expect(listVisibleStepIndices(flow, answers)).toEqual([0, 2, 3]);
    const tilesStep = flow.steps[1];
    expect(tilesStep !== undefined && isStepVisible(tilesStep, answers)).toBe(
      false,
    );
    expect(resolveAdjacentVisibleStepIndex(flow, answers, 0, 1)).toBe(2);
  });

  it("clears hidden step answers when material changes", () => {
    const flow = makeFlow([
      materialPickStep(),
      gateStep("tilesOnly", "tiles", {
        groups: [
          {
            id: "exteriorFormat",
            mode: "exclusive",
            options: [
              {
                id: "formatE01",
                kind: "choice",
                titleBg: "F",
                catalogCode: "E01",
                quantityFrom: "area",
              },
            ],
          },
        ],
      }),
    ]);
    const answers = {
      ...emptyFlowAnswers(),
      selected: { material: ["stone"], exteriorFormat: ["formatE01"] },
      quantities: { area: 10 },
    };
    clearAnswersOnHiddenSteps(flow, answers);
    expect(answers.selected["exteriorFormat"]).toBeUndefined();
  });
});

function optionsWithCatalogCode(flow: FlowDefinition): number {
  return flow.steps.reduce(
    (count, step) =>
      count +
      step.groups.reduce(
        (groupCount, group) =>
          groupCount +
          group.options.filter((option) => option.catalogCode !== undefined)
            .length,
        0,
      ),
    0,
  );
}

describe("exterior flow content", () => {
  const flow = parseFlow(
    JSON.parse(readFileSync("content/calculator/exterior.json", "utf8")),
    catalog,
  );

  it("exposes three material branches without pricing options", () => {
    expect(optionsWithCatalogCode(flow)).toBe(0);
  });

  it("tiles path skips raised and stone steps", () => {
    const answers = {
      ...emptyFlowAnswers(),
      selected: { material: ["tiles"] },
    };
    expect(listVisibleStepIndices(flow, answers)).toEqual([0, 1, 2, 3]);
  });

  it("raised pick advances to raisedAreaHeight, not final", () => {
    const answers = {
      ...emptyFlowAnswers(),
      selected: { material: ["raised"] },
    };
    expect(resolveAdjacentVisibleStepIndex(flow, answers, 0, 1)).toBe(4);
    expect(resolveAdjacentVisibleStepIndex(flow, answers, 4, 1)).toBe(5);
  });
});
