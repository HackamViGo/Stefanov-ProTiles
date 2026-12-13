/**
 * @file builds QuestionBoardSlice props for organism markup tests.
 */

import type { BranchDocument, BranchStep } from "@/contracts/calculator/types";
import { buildCatalogIndex } from "@/contracts/calculator/catalog";
import { buildBranchWorkspaceModel } from "@/logic/calculator/buildBranchWorkspaceModel";
import { loadCalculatorBranchPage } from "@/logic/calculator/loadCalculatorBranchPage";
import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";
import { loadPricingDisplayLabels } from "@/logic/pricing/loadPricingDisplayLabels";
import {
  buildQuestionBoardSlice,
  type QuestionBoardSlice,
} from "@/contracts/calculator/questionBoardViewModel";
import type { QuestionBoardProps } from "@/ui/components/organisms/calculator/QuestionBoard";
import {
  calculatorCatalogIndex,
  calculatorContractFixture,
  freshStepAnswers,
} from "./calculatorFixtures";

const displayLabels = loadPricingDisplayLabels();
const liveCatalogIndex = buildCatalogIndex(loadPricingCatalog());

function catalogIndexFor(branch: BranchDocument) {
  return branch.steps.some((step) => step.id === "materialPick")
    ? calculatorCatalogIndex()
    : liveCatalogIndex;
}

const noop = (): void => {};

type SliceInput = Parameters<typeof buildQuestionBoardSlice>[0];

/**
 * Default QuestionBoard slice from the contract fixture branch.
 *
 * @param overrides - Partial hook slice input.
 * @returns Props for QuestionBoard.
 */
function questionBoardSliceFixture(
  overrides: Partial<SliceInput> = {},
): QuestionBoardSlice {
  const branch = overrides.branch ?? calculatorContractFixture();
  const stepIndex = overrides.stepIndex ?? 0;
  const step = overrides.step ?? branch.steps[stepIndex];
  const workspace =
    overrides.workspaceStep ??
    buildBranchWorkspaceModel(branch, catalogIndexFor(branch), displayLabels)
      .steps[stepIndex];
  return buildQuestionBoardSlice({
    branch,
    workspaceStep: workspace,
    step,
    visibleStepCount: branch.steps.length,
    stepIndex,
    draft: freshStepAnswers(),
    quantityStrings: {},
    attemptedAdvance: false,
    activeNudgeGroupId: undefined,
    openPrompt: null,
    showStep: true,
    onSelect: noop,
    onDeselect: noop,
    onQuantityChange: noop,
    onQuantityBlurClear: () => {
      noop();
    },
    onQuantityBlurCommit: () => {
      noop();
    },
    onEscape: noop,
    onBack: noop,
    onContinue: noop,
    onPromptConfirm: noop,
    onPromptCancel: noop,
    ...overrides,
  });
}

/**
 * QuestionBoard organism props for markup tests.
 *
 * @param overrides - Partial hook slice input.
 * @returns Props for QuestionBoard.
 */
export function questionBoardOrganismFixture(
  overrides: Partial<SliceInput> = {},
): QuestionBoardProps {
  return questionBoardSliceFixture(overrides);
}

/**
 * Bathroom branch step by id for content-backed markup tests.
 *
 * @param stepId - Step id from bathroom.json.
 * @returns Parsed step and branch document.
 * @throws {Error} When the step id is missing from bathroom.json.
 */
export function bathroomStepPair(stepId: string): {
  branch: BranchDocument;
  step: BranchStep;
  stepIndex: number;
} {
  const loaded = loadCalculatorBranchPage("bathroom");
  const stepIndex = loaded.branch.steps.findIndex(
    (entry) => entry.id === stepId,
  );
  if (stepIndex < 0) {
    throw new Error(`missing step ${stepId}`);
  }
  const step = loaded.branch.steps[stepIndex];
  if (step === undefined) {
    throw new Error(`missing step ${stepId}`);
  }
  return { branch: loaded.branch, step, stepIndex };
}
