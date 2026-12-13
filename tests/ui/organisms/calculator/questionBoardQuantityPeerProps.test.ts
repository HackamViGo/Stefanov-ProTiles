/**
 * @file QuantityCard memo inputs stay stable on peer quantity keystrokes (SPEC C4.2-3).
 */

import { describe, expect, it } from "vitest";

import { buildCatalogIndex } from "@/contracts/calculator/catalog";
import {
  buildQuestionBoardSlice,
  type QuestionBoardSlice,
} from "@/contracts/calculator/questionBoardViewModel";
import { buildBranchWorkspaceModel } from "@/logic/calculator/buildBranchWorkspaceModel";
import { loadPricingCatalog } from "@/logic/pricing/loadPricingCatalog";
import { loadPricingDisplayLabels } from "@/logic/pricing/loadPricingDisplayLabels";
import { freshStepAnswers } from "../../../helpers/calculatorFixtures";
import { bathroomStepPair } from "../../../helpers/questionBoardSliceFixture";

const displayLabels = loadPricingDisplayLabels();
const catalogIndex = buildCatalogIndex(loadPricingCatalog());

type MappedOption = QuestionBoardSlice["groups"][number]["options"][number];

function demolitionFloorOption(slice: QuestionBoardSlice): MappedOption {
  const group = slice.groups.find((entry) => entry.id === "demolitionItems");
  const floor = group?.options.find((entry) => entry.id === "demolishFloor");
  if (floor === undefined) {
    throw new Error("missing demolishFloor option");
  }
  return floor;
}

/** Props QuantityCard memo compares when another option's string changes. */
function quantityCardMemoSnapshot(option: MappedOption) {
  return {
    title: option.title,
    mode: option.mode,
    selected: option.selected,
    quantityValue: option.quantityValue,
    quantityInvalid: option.quantityInvalid,
    invalidMessage: option.invalidMessage,
    onSelect: option.onSelect,
    onDeselect: option.onDeselect,
    onQuantityChange: option.onQuantityChange,
    onQuantityBlurClear: option.onQuantityBlurClear,
    onQuantityBlurCommit: option.onQuantityBlurCommit,
  };
}

describe("QuestionBoard quantity peer props", () => {
  // spec: C4.2-3
  it("keeps peer QuantityCard props stable when another quantity string changes", () => {
    const { branch, step, stepIndex } = bathroomStepPair("demolition");
    const workspaceStep = buildBranchWorkspaceModel(
      branch,
      catalogIndex,
      displayLabels,
    ).steps[stepIndex];
    const draft = {
      ...freshStepAnswers(),
      selected: { demolitionItems: ["demolishWalls"] },
    };
    const handlers = {
      onSelect: () => {},
      onDeselect: () => {},
      onQuantityChange: () => {},
      onQuantityBlurClear: () => {},
      onQuantityBlurCommit: () => {},
      onEscape: () => {},
      onBack: () => {},
      onContinue: () => {},
      onPromptConfirm: () => {},
      onPromptCancel: () => {},
    };
    const base = {
      branch,
      workspaceStep,
      step,
      visibleStepCount: branch.steps.length,
      stepIndex,
      draft,
      attemptedAdvance: false,
      activeNudgeGroupId: undefined,
      openPrompt: null,
      showStep: true,
      ...handlers,
    };
    const before = buildQuestionBoardSlice({
      ...base,
      quantityStrings: { demolishWalls: "5" },
    });
    const peerBefore = quantityCardMemoSnapshot(demolitionFloorOption(before));
    const after = buildQuestionBoardSlice({
      ...base,
      quantityStrings: { demolishWalls: "56" },
    });
    const peerAfter = quantityCardMemoSnapshot(demolitionFloorOption(after));
    // WHY: React.memo on QuantityCard skips peer re-render only when these stay referentially equal.
    expect(peerAfter).toEqual(peerBefore);
    expect(peerAfter.onQuantityChange).toBe(peerBefore.onQuantityChange);
    expect(peerAfter.onQuantityBlurCommit).toBe(
      peerBefore.onQuantityBlurCommit,
    );
  });
});
