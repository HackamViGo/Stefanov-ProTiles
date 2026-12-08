/**
 * @file QuestionBoard organism markup tests (static render).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { QuestionBoard } from "@/ui/components/organisms/calculator/QuestionBoard";
import {
  areaBandEscapeStep,
  calculatorContractFixture,
  debrisPromptStep,
  freshStepAnswers,
  makeBranchDocument,
  quantityClearsGroupStep,
} from "../../../helpers/calculatorFixtures";
import {
  bathroomStepPair,
  questionBoardOrganismFixture,
} from "../../../helpers/questionBoardSliceFixture";

function renderBoard(
  overrides: Parameters<typeof questionBoardOrganismFixture>[0] = {},
): string {
  return renderToStaticMarkup(
    createElement(QuestionBoard, questionBoardOrganismFixture(overrides)),
  );
}

describe("QuestionBoard smoke", () => {
  // spec: C11-5
  it("renders the active step shell without throwing", () => {
    const html = renderBoard();
    expect(html).toContain("calculator-step");
    expect(html).toContain("calculator-progress");
  });
});

describe("QuestionBoard progress", () => {
  // spec: C3-4
  it("shows progress totals from the branch step count", () => {
    const { branch, stepIndex } = bathroomStepPair("developedArea");
    const total = String(branch.steps.length);
    const html = renderBoard({ branch, stepIndex });
    expect(html).toContain(`1 / ${total}`);
  });
});

describe("QuestionBoard advance", () => {
  // spec: C4.1-2
  it("hides Continue on auto-advance steps", () => {
    const branch = calculatorContractFixture();
    const html = renderBoard({
      branch,
      step: branch.steps[0],
      stepIndex: 0,
    });
    expect(html).not.toContain(branch.nextLabelBg);
    expect(html).not.toContain("button--primary");
  });

  // spec: C4.1-2
  it("shows Back and Continue on manual steps", () => {
    const branch = makeBranchDocument([quantityClearsGroupStep()]);
    const html = renderBoard({
      branch,
      step: branch.steps[0],
      stepIndex: 0,
    });
    expect(html).toContain(branch.backLabelBg);
    expect(html).toContain(branch.nextLabelBg);
    expect(html).toContain("button--primary");
    expect(html).toContain("button--secondary");
  });
});

describe("QuestionBoard escape and validation", () => {
  // spec: C4.1-3
  it("renders the escape action above the navigation buttons", () => {
    const branch = makeBranchDocument([areaBandEscapeStep()]);
    const escape = branch.steps[0]?.escape;
    const html = renderBoard({
      branch,
      step: branch.steps[0],
      stepIndex: 0,
    });
    expect(escape?.labelBg).toBeDefined();
    expect(html).toContain(escape?.labelBg ?? "");
    expect(html.indexOf(escape?.labelBg ?? "")).toBeLessThan(
      html.indexOf("button--secondary"),
    );
  });

  // spec: C4.1-5
  it("marks only the GroupTitle when a required group is unsatisfied", () => {
    const branch = makeBranchDocument([
      {
        id: "requiredPick",
        questionBg: "Pick one",
        advance: "manual",
        requiredGroups: ["size"],
        groups: [
          {
            id: "size",
            titleBg: "Package size",
            mode: "exclusive",
            options: [
              {
                id: "small",
                kind: "choice",
                catalogCode: "B01",
                descriptionBg: "Small",
              },
            ],
          },
        ],
      },
    ]);
    const html = renderBoard({
      branch,
      step: branch.steps[0],
      stepIndex: 0,
      attemptedAdvance: true,
    });
    expect(html).toContain("calculator-group--error");
    expect(html).toContain(branch.chooseToContinueBg);
    expect(html).not.toContain("calculator-option--required-error");
  });
});

describe("QuestionBoard groups", () => {
  // spec: C4.1-6
  it("renders a group legend only when titleBg is set", () => {
    const { branch, step, stepIndex } = bathroomStepPair("details");
    const withLegend = renderBoard({ branch, step, stepIndex });
    expect(withLegend).toContain("Конструкции и детайли");
    expect(withLegend).toContain("calculator-group__title");

    const developed = bathroomStepPair("developedArea");
    const withoutLegend = renderBoard({
      branch: developed.branch,
      step: developed.step,
      stepIndex: developed.stepIndex,
    });
    expect(withoutLegend).not.toContain("calculator-group__title");
  });

  // spec: C4.1-11
  it("shows nudge copy under the group title on first advance", () => {
    const demolition = quantityClearsGroupStep();
    const group = demolition.groups[0];
    if (group === undefined) {
      throw new Error("missing demolition group");
    }
    const step = {
      ...demolition,
      groups: [{ ...group, titleBg: "Demolition scope" }],
      nudgeGroups: [
        {
          groupId: "demolitionItems",
          promptBg: "Add a quantity before continuing",
        },
      ],
    };
    const branch = makeBranchDocument([step]);
    const html = renderBoard({
      branch,
      step,
      stepIndex: 0,
      activeNudgeGroupId: "demolitionItems",
      attemptedAdvance: true,
    });
    expect(html).toContain("Add a quantity before continuing");
    expect(html).toContain("calculator-step__nav-hint");
  });
});

describe("QuestionBoard prompt and quantity", () => {
  // spec: C4.1-10
  it("renders the debris DecisionDialog when the prompt is open", () => {
    const step = debrisPromptStep();
    const branch = makeBranchDocument([step]);
    const html = renderBoard({
      branch,
      step,
      stepIndex: 0,
      openPrompt: step.prompt ?? null,
    });
    expect(html).toContain("calculator-prompt");
    expect(html).toContain(step.prompt?.titleBg ?? "");
    expect(html).toContain('open=""');
  });

  // spec: C4.5-1
  it("shows a quantity field when a card is selected without pre-filled strings", () => {
    const branch = makeBranchDocument([quantityClearsGroupStep()]);
    const group = branch.steps[0]?.groups[0];
    const walls = group?.options[0];
    if (walls === undefined) {
      throw new Error("missing walls option");
    }
    const html = renderBoard({
      branch,
      step: branch.steps[0],
      stepIndex: 0,
      draft: {
        ...freshStepAnswers(),
        selected: { demolitionItems: [walls.id] },
      },
    });
    expect(html).toContain("calculator-option__input");
  });

  // spec: C2-7
  it("keeps QuantityInput inside selected quantity cards only", () => {
    const branch = makeBranchDocument([quantityClearsGroupStep()]);
    const html = renderBoard({
      branch,
      step: branch.steps[0],
      stepIndex: 0,
      draft: {
        ...freshStepAnswers(),
        selected: { demolitionItems: ["demolishWalls"] },
        quantities: { demolishWalls: 2 },
      },
      quantityStrings: { demolishWalls: "2" },
    });
    expect(html).toContain("calculator-option__input");
    expect(html.match(/calculator-option__input/g)?.length).toBe(1);
  });
});
