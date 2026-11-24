/**
 * @file answer clearing for calculator escape selections.
 */

import { describe, expect, it } from "vitest";
import { emptyFlowAnswers } from "../../src/contracts/calculator/answers";
import type { FlowDefinition } from "../../src/contracts/calculator/flow";
import { clearStepQuantityFieldStrings } from "../../src/ui/hooks/calculator/flow/answers/calculatorFlowClearQuantityFields";
import { applyCalculatorEscapeSelection } from "../../src/ui/hooks/calculator/flow/answers/calculatorFlowEscapeSelection";
import { makeFlow } from "../contracts/calculator/fixtures";

const step: FlowDefinition["steps"][number] = {
  id: "format",
  questionBg: "Format",
  advance: "manual",
  requiredGroups: [],
  groups: [
    {
      id: "area",
      mode: "exclusive",
      options: [
        {
          id: "formatT04",
          kind: "quantity",
          titleBg: "60x120",
          unit: "m2",
        },
      ],
    },
  ],
  escape: {
    id: "unknownArea",
    labelBg: "Unknown area",
    lineLabelBg: "Unknown area",
    effect: "skip_to_final",
  },
};

describe("applyCalculatorEscapeSelection", () => {
  it("clears selections and quantities from the skipped Step", () => {
    const answers = emptyFlowAnswers();
    answers.selected["area"] = ["formatT04"];
    answers.selected["later"] = ["keep"];
    answers.quantities["formatT04"] = 10;
    answers.quantities["laterQuantity"] = 2;

    const next = applyCalculatorEscapeSelection({
      answers,
      step,
      escapeId: "unknownArea",
    });

    expect(next.escapes).toEqual(["unknownArea"]);
    expect(next.selected).toEqual({ later: ["keep"] });
    expect(next.quantities).toEqual({ laterQuantity: 2 });
  });

  it("keeps Step answers for an inspection-only escape", () => {
    const answers = emptyFlowAnswers();
    answers.selected["area"] = ["formatT04"];
    const inspectionStep: FlowDefinition["steps"][number] = {
      ...step,
      escape: {
        id: "unknownArea",
        labelBg: "Unknown area",
        lineLabelBg: "Unknown area",
        effect: "add_inspection_line",
      },
    };

    const next = applyCalculatorEscapeSelection({
      answers,
      step: inspectionStep,
      escapeId: "unknownArea",
    });

    expect(next.selected).toEqual({ area: ["formatT04"] });
    expect(next.escapes).toEqual(["unknownArea"]);
  });
});

describe("clearStepQuantityFieldStrings", () => {
  it("removes quantity drafts from the skipped Step only", () => {
    const flow = makeFlow([step]);

    expect(
      clearStepQuantityFieldStrings(flow, 0, {
        formatT04: "10",
        laterQuantity: "2",
      }),
    ).toEqual({ laterQuantity: "2" });
  });
});
