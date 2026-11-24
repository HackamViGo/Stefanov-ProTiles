/**
 * @file nudge blocking when a step escape skips to final.
 */

import { describe, expect, it } from "vitest";
import { emptyFlowAnswers } from "../../src/contracts/calculator/answers";
import type { FlowDefinition } from "../../src/contracts/calculator/flow";
import { findBlockingNudge } from "../../src/ui/hooks/calculator/flow/navigation/calculatorFlowNudgeAdvance";

const step: FlowDefinition["steps"][number] = {
  id: "formatAndArea",
  questionBg: "Format",
  advance: "manual",
  requiredGroups: [],
  nudgeGroups: [{ groupId: "tileFormat", promptBg: "Choose a format" }],
  groups: [
    {
      id: "tileFormat",
      mode: "exclusive",
      options: [{ id: "format", kind: "quantity", titleBg: "Format" }],
    },
  ],
  escape: {
    id: "unknownArea",
    labelBg: "Unknown area",
    lineLabelBg: "Unknown area",
    effect: "skip_to_final",
  },
};

describe("findBlockingNudge", () => {
  it("does not block an active skip-to-final escape", () => {
    const answers = emptyFlowAnswers();
    answers.escapes = ["unknownArea"];

    expect(
      findBlockingNudge({
        step,
        nudges: step.nudgeGroups ?? [],
        answers,
        consumedGroupIds: {},
      }),
    ).toBeUndefined();
  });

  it("blocks an unanswered nudge without an active skip escape", () => {
    expect(
      findBlockingNudge({
        step,
        nudges: step.nudgeGroups ?? [],
        answers: emptyFlowAnswers(),
        consumedGroupIds: {},
      }),
    ).toEqual({ groupId: "tileFormat", promptBg: "Choose a format" });
  });
});
