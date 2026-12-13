/**
 * @file pure draft updates for QuestionBoard selection handlers.
 */

import {
  applyEscape,
  cleanQuantities,
  deselectOption,
  deselectQuantityOptionOnBlur,
  isInvalidCandidateText,
  mergePendingQuantityStrings,
  parseQuantityInput,
  selectOption,
  setPromptAnswer,
} from "@/contracts/calculator/answers";
import type {
  BranchGroup,
  BranchOption,
  StepAnswers,
} from "@/contracts/calculator/types";
import type { useQuestionBoardCommit } from "./useQuestionBoardCommit";
import type { useQuestionBoardCore } from "./useQuestionBoardCore";

type Core = ReturnType<typeof useQuestionBoardCore>;
type Commit = ReturnType<typeof useQuestionBoardCommit>;

type QuestionBoardSelectionLive = { core: Core; commit: Commit };

function optionOnActiveStep(
  step: NonNullable<Core["currentStep"]>,
  optionId: string,
): boolean {
  return step.groups.some((group) =>
    group.options.some((entry) => entry.id === optionId),
  );
}

function dropUnselectedGroupQuantityStrings(
  live: QuestionBoardSelectionLive,
  group: BranchGroup,
  next: StepAnswers,
): void {
  if (group.mode !== "exclusive") {
    return;
  }
  // WHY: a kept candidate pair [old, candidate] must keep the old card's field text (C4.5-6).
  const keepIds = new Set(next.selected[group.id] ?? []);
  const dropIds = new Set(
    group.options.map((entry) => entry.id).filter((id) => !keepIds.has(id)),
  );
  if (dropIds.size === 0) {
    return;
  }
  live.core.setQuantityStrings((prev) =>
    Object.fromEntries(
      Object.entries(prev).filter(([key]) => !dropIds.has(key)),
    ),
  );
}

function draftWithPendingQuantityStrings(
  live: QuestionBoardSelectionLive,
): StepAnswers {
  const currentStep = live.core.currentStep;
  if (currentStep === undefined) {
    return live.core.draft;
  }
  return mergePendingQuantityStrings(
    currentStep,
    live.core.draft,
    live.core.quantityStrings,
  );
}

/**
 * Applies one option pick on the draft step.
 *
 * @param live - Current wizard state and commit helpers.
 * @param group - Target group definition.
 * @param option - Picked option.
 */
export function runSelect(
  live: QuestionBoardSelectionLive,
  group: BranchGroup,
  option: BranchOption,
): void {
  const currentStep = live.core.currentStep;
  if (currentStep === undefined) {
    return;
  }
  live.commit.clearAdvanceTimer();
  const base = draftWithPendingQuantityStrings(live);
  const next = selectOption({
    step: currentStep,
    group,
    option,
    prev: base,
    measures: live.core.measures,
  });
  live.core.setDraft(next);
  dropUnselectedGroupQuantityStrings(live, group, next);
  live.commit.scheduleAutoAdvance(next);
}

/**
 * Deselects one card from its check square and clears its field (SPEC C4.5-7).
 *
 * @param live - Current wizard state and commit helpers.
 * @param group - Target group definition.
 * @param option - Option whose check square was clicked.
 */
export function runDeselect(
  live: QuestionBoardSelectionLive,
  group: BranchGroup,
  option: BranchOption,
): void {
  const currentStep = live.core.currentStep;
  if (currentStep === undefined) {
    return;
  }
  live.commit.clearAdvanceTimer();
  live.core.setDraft((prev) =>
    deselectOption({ step: currentStep, group, option, prev }),
  );
  live.core.setQuantityStrings((strings) =>
    Object.fromEntries(
      Object.entries(strings).filter(([key]) => key !== option.id),
    ),
  );
}

/**
 * Applies the step escape pick.
 *
 * @param live - Current wizard state and commit helpers.
 */
export function runEscape(live: QuestionBoardSelectionLive): void {
  const currentStep = live.core.currentStep;
  if (currentStep?.escape === undefined) {
    return;
  }
  live.commit.clearAdvanceTimer();
  const next = applyEscape(currentStep.escape, live.core.draft);
  live.core.setDraft(next);
  live.commit.scheduleAutoAdvance(next);
}

/**
 * Stores a prompt answer and commits the step.
 *
 * @param live - Current wizard state and commit helpers.
 * @param choice - Prompt yes/no answer.
 */
export function runPromptAnswer(
  live: QuestionBoardSelectionLive,
  choice: "yes" | "no",
): void {
  const currentStep = live.core.currentStep;
  const activePrompt = live.core.openPrompt;
  if (activePrompt == null || currentStep === undefined) {
    return;
  }
  const base = draftWithPendingQuantityStrings(live);
  const next = cleanQuantities(
    currentStep,
    setPromptAnswer({
      promptId: activePrompt.id,
      choice,
      prev: base,
    }),
  );
  live.core.setOpenPrompt(null);
  live.core.setDraft(next);
  live.commit.commitAndAdvance(next);
}

/**
 * Updates quantity string state and draft measures.
 *
 * @param live - Current wizard state and commit helpers.
 * @param group - Quantity group definition.
 * @param option - Quantity option.
 * @param raw - Visitor field text.
 */
export function runSetQuantityString(
  live: QuestionBoardSelectionLive,
  group: BranchGroup,
  option: BranchOption,
  raw: string,
): void {
  const currentStep = live.core.currentStep;
  if (currentStep === undefined) {
    return;
  }
  live.commit.clearAdvanceTimer();
  live.core.setQuantityStrings((prev) => ({ ...prev, [option.id]: raw }));
}

/**
 * Commits a quantity field into the draft on blur or Enter (SPEC C4.2-3).
 *
 * @param live - Current wizard state and commit helpers.
 * @param option - Quantity option.
 * @param raw - Visitor field text.
 */
export function runQuantityBlurCommit(
  live: QuestionBoardSelectionLive,
  option: BranchOption,
  raw: string,
): void {
  const currentStep = live.core.currentStep;
  if (currentStep === undefined) {
    return;
  }
  if (!optionOnActiveStep(currentStep, option.id)) {
    return;
  }
  if (parseQuantityInput(raw) === undefined) {
    return;
  }
  const group = currentStep.groups.find((entry) =>
    entry.options.some((candidate) => candidate.id === option.id),
  );
  if (
    group !== undefined &&
    isInvalidCandidateText(group, option, live.core.draft, raw)
  ) {
    // C4.5-6: an invalid candidate is dropped like an empty one.
    runQuantityBlurClear(live, group, option, raw);
    return;
  }
  live.commit.clearAdvanceTimer();
  const strings = { ...live.core.quantityStrings, [option.id]: raw };
  live.core.setQuantityStrings(strings);
  const next = mergePendingQuantityStrings(
    currentStep,
    live.core.draft,
    strings,
  );
  live.core.setDraft(next);
  if (group !== undefined) {
    dropUnselectedGroupQuantityStrings(live, group, next);
  }
}

/**
 * Clears an empty quantity selection after blur.
 *
 * @param live - Current wizard state and commit helpers.
 * @param group - Quantity group definition.
 * @param option - Quantity option.
 * @param raw - Visitor field text at blur.
 */
export function runQuantityBlurClear(
  live: QuestionBoardSelectionLive,
  group: BranchGroup,
  option: BranchOption,
  raw: string,
): void {
  const currentStep = live.core.currentStep;
  if (currentStep === undefined) {
    return;
  }
  if (!optionOnActiveStep(currentStep, option.id)) {
    return;
  }
  live.core.setDraft((prev) =>
    deselectQuantityOptionOnBlur({
      step: currentStep,
      group,
      option,
      raw,
      prev,
    }),
  );
  live.core.setQuantityStrings((strings) =>
    Object.fromEntries(
      Object.entries(strings).filter(([key]) => key !== option.id),
    ),
  );
}
