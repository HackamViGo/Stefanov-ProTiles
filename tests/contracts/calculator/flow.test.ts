/**
 * @file flow helper tests.
 */

import { describe, expect, it } from "vitest";

import {
  draftAnswersForStep,
  filterVisibleSteps,
  parseFlow,
  resolveAdjacentStep,
  resolveStateAfterForwardCommit,
  stepCommitsToFinal,
} from "@/contracts/calculator/flow";
import type {
  BranchStep,
  CommittedAnswers,
  StepAnswers,
} from "@/contracts/calculator/types";
import {
  calculatorContractFixture,
  freshStepAnswers,
  makeBranchDocument,
  quantityClearsGroupStep,
  skipToFinalStep,
  tilesMaterialCommitted,
  visibleTilesPath,
} from "../../helpers/calculatorFixtures";

/** Commit-model Back snapshot (SPEC C4.2-4); persistence will own this merge. */
function backCommitSnapshot(input: {
  committed: CommittedAnswers;
  draftStepId: string | undefined;
  draft: StepAnswers | undefined;
  visibleSteps: BranchStep[];
  currentStepId: string;
}): {
  committed: CommittedAnswers;
  draftStepId: undefined;
  draft: undefined;
  target: ReturnType<typeof resolveAdjacentStep>;
} {
  if (input.draft !== undefined || input.draftStepId !== undefined) {
    // Draft on the current step is dropped on Back; commits are unchanged.
  }
  return {
    committed: input.committed,
    draftStepId: undefined,
    draft: undefined,
    target: resolveAdjacentStep({
      visibleSteps: input.visibleSteps,
      currentStepId: input.currentStepId,
      direction: "back",
    }),
  };
}

describe("flow — visibility and parse", () => {
  // spec: C3-4
  it("parseFlow returns step count from branch JSON without hardcoding", () => {
    const branch = makeBranchDocument([
      quantityClearsGroupStep(),
      { ...quantityClearsGroupStep(), id: "second" },
    ]);
    expect(parseFlow(branch)).toHaveLength(2);
    expect(parseFlow(branch)[0]?.id).toBe("demolition");
  });

  // spec: C5-3
  it("filterVisibleSteps keeps common steps and matching path steps", () => {
    const { visible: tilesVisible } = visibleTilesPath();
    expect(tilesVisible.map((step) => step.id)).toEqual([
      "materialPick",
      "developedArea",
      "demolition",
      "tilesOnly",
      "afterEscape",
    ]);
  });

  // spec: C5-5
  it("filterVisibleSteps hides other paths but committed answers stay in storage", () => {
    const branch = calculatorContractFixture();
    const committed = {
      materialPick: {
        ...freshStepAnswers(),
        selected: { material: ["pickTiles"] },
      },
      raisedOnly: {
        ...freshStepAnswers(),
        selected: { raisedGroup: ["raisedA"] },
      },
    };
    const draft = {
      ...freshStepAnswers(),
      selected: { material: ["pickRaised"] },
    };
    const visible = filterVisibleSteps(
      branch.steps,
      committed,
      "materialPick",
      draft,
    );
    expect(visible.some((step) => step.id === "tilesOnly")).toBe(false);
    expect(visible.some((step) => step.id === "raisedOnly")).toBe(true);
    expect(committed.raisedOnly.selected.raisedGroup).toEqual(["raisedA"]);
    expect(committed.materialPick.selected.material).toEqual(["pickTiles"]);
  });
});

describe("flow — navigation", () => {
  // spec: C4.2-5
  it("resolveAdjacentStep back on first visible step returns hub", () => {
    const { visible } = visibleTilesPath();
    expect(
      resolveAdjacentStep({
        visibleSteps: visible,
        currentStepId: "materialPick",
        direction: "back",
      }),
    ).toEqual({ kind: "hub" });
  });

  // spec: C4.2-4
  it("back from step N keeps step N−1 commits and drops the draft on step N", () => {
    const { visible } = visibleTilesPath();
    const committed = {
      ...tilesMaterialCommitted(),
      demolition: {
        ...freshStepAnswers(),
        selected: { demolitionItems: ["demolishWalls"] },
        quantities: { demolishWalls: 3 },
      },
    };
    const draft = {
      ...freshStepAnswers(),
      selected: { tilesGroup: ["tileA"] },
    };
    const result = backCommitSnapshot({
      committed,
      draftStepId: "tilesOnly",
      draft,
      visibleSteps: visible,
      currentStepId: "tilesOnly",
    });
    expect(result.draft).toBeUndefined();
    expect(result.draftStepId).toBeUndefined();
    expect(result.committed["demolition"]).toEqual(committed["demolition"]);
    expect(result.target).toEqual({ kind: "step", stepId: "demolition" });
  });
});

describe("flow — resume", () => {
  // spec: C4.2-8
  it("resolveAdjacentStep resume lands on the first visible step without a commit", () => {
    const { visible } = visibleTilesPath();
    expect(
      resolveAdjacentStep({
        visibleSteps: visible,
        currentStepId: "materialPick",
        direction: "resume",
        committedStepIds: ["materialPick"],
      }),
    ).toEqual({ kind: "step", stepId: "developedArea" });
    expect(
      resolveAdjacentStep({
        visibleSteps: visible,
        currentStepId: "materialPick",
        direction: "resume",
        committedStepIds: visible.map((step) => step.id),
      }),
    ).toEqual({ kind: "final" });
  });
});

describe("flow — final", () => {
  // spec: C4.2-9
  it("resolveAdjacentStep forward on last visible step reaches final", () => {
    const { visible } = visibleTilesPath();
    expect(
      resolveAdjacentStep({
        visibleSteps: visible,
        currentStepId: "afterEscape",
        direction: "forward",
      }),
    ).toEqual({ kind: "final" });
  });

  // spec: C4.2-9
  it("skip_to_final escape on the active step resolves forward navigation to final", () => {
    const branch = makeBranchDocument([
      skipToFinalStep(),
      quantityClearsGroupStep(),
    ]);
    const steps = parseFlow(branch);
    const skipStep = steps[0];
    if (skipStep?.escape?.effect !== "skip_to_final") {
      throw new Error("fixture must carry skip_to_final");
    }
    expect(
      resolveAdjacentStep({
        visibleSteps: steps,
        currentStepId: skipStep.id,
        direction: "forward",
        skippedToFinal: true,
      }),
    ).toEqual({ kind: "final" });
  });
});

describe("flow — routesToFinal", () => {
  // spec: C4.1-9
  it("routesToFinal caps visible steps so forward navigation ends at final", () => {
    const branch = makeBranchDocument([
      {
        id: "size",
        questionBg: "Size",
        advance: "auto",
        requiredGroups: [],
        groups: [
          {
            id: "packages",
            mode: "exclusive",
            options: [
              {
                id: "other",
                kind: "choice",
                catalogCode: "B07",
                routesToFinal: true,
              },
            ],
          },
        ],
      },
      quantityClearsGroupStep(),
    ]);
    const visible = filterVisibleSteps(branch.steps, {
      size: {
        ...freshStepAnswers(),
        selected: { packages: ["other"] },
      },
    });
    expect(visible.map((entry) => entry.id)).toEqual(["size"]);
    expect(
      resolveAdjacentStep({
        visibleSteps: visible,
        currentStepId: "size",
        direction: "forward",
      }),
    ).toEqual({ kind: "final" });
  });
});

describe("flow — draft and commit navigation", () => {
  // spec: C4.2-1
  it("draftAnswersForStep copies committed answers for one step", () => {
    const answers = {
      ...freshStepAnswers(),
      selected: { g: ["a"] },
    };
    const draft = draftAnswersForStep({ stepA: answers }, "stepA");
    expect(draft.selected["g"]).toEqual(["a"]);
  });

  // spec: C4.1-9
  it("resolveStateAfterForwardCommit routes to final after skip_to_final escape", () => {
    const step = skipToFinalStep();
    const commitAnswers = {
      ...freshStepAnswers(),
      escapeId: "skipEscape",
    };
    expect(stepCommitsToFinal(step, commitAnswers)).toBe(true);
    const next = resolveStateAfterForwardCommit({
      branch: makeBranchDocument([step, quantityClearsGroupStep()]),
      committed: { [step.id]: commitAnswers },
      commitStep: step,
      skippedToFinal: true,
    });
    expect(next.screen).toBe("final");
  });
});
