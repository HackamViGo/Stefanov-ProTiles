/**
 * @file step list and navigation helpers (SPEC §3–5, §4.2).
 */

import { parseBranchDocument } from "./branchSchema";
import { mergeCommittedDraftAnswers } from "./answers";
import type {
  BranchDocument,
  BranchStep,
  CommittedAnswers,
  ExteriorPath,
  StepAnswers,
} from "./types";

/** Result of {@link resolveAdjacentStep}. */
export type AdjacentStepResult =
  { kind: "hub" } | { kind: "step"; stepId: string } | { kind: "final" };

/**
 * Returns validated steps from branch JSON (SPEC C3-4).
 *
 * @param branch - Parsed branch document or raw JSON.
 * @returns Step definitions from content.
 */
export function parseFlow(branch: unknown): BranchStep[] {
  return parseBranchDocument(branch).steps;
}

/**
 * Whether answers on one step commit the branch to the final screen (SPEC C4.1-9).
 *
 * @param step - Step definition.
 * @param answers - Draft or committed answers for the step.
 * @returns True when escape or a routesToFinal pick applies.
 */
export function stepCommitsToFinal(
  step: BranchStep,
  answers: StepAnswers,
): boolean {
  const escape = step.escape;
  if (escape?.effect === "skip_to_final" && answers.escapeId === escape.id) {
    return true;
  }
  for (const group of step.groups) {
    for (const optionId of answers.selected[group.id] ?? []) {
      const option = group.options.find((entry) => entry.id === optionId);
      if (option?.routesToFinal === true) {
        return true;
      }
    }
  }
  return false;
}

function deriveActiveExteriorPath(
  steps: BranchStep[],
  committed: CommittedAnswers,
  draftStepId?: string,
  draft?: StepAnswers,
): ExteriorPath | undefined {
  const gateStep = steps.find((step) => step.path === undefined);
  if (gateStep === undefined) {
    return undefined;
  }
  const answers =
    draftStepId === gateStep.id && draft !== undefined
      ? draft
      : committed[gateStep.id];
  if (answers === undefined) {
    return undefined;
  }
  for (const group of gateStep.groups) {
    const picked = answers.selected[group.id] ?? [];
    for (const optionId of picked) {
      const option = group.options.find((entry) => entry.id === optionId);
      if (option?.path !== undefined) {
        return option.path;
      }
    }
  }
  return undefined;
}

function capStepsByRouting(
  steps: BranchStep[],
  answersByStep: CommittedAnswers,
): BranchStep[] {
  let lastIndex = steps.length - 1;
  for (let index = 0; index < steps.length; index += 1) {
    const step = steps[index];
    if (step === undefined) {
      continue;
    }
    const answers = answersByStep[step.id];
    if (answers !== undefined && stepCommitsToFinal(step, answers)) {
      lastIndex = Math.min(lastIndex, index);
    }
  }
  return steps.slice(0, lastIndex + 1);
}

/**
 * Keeps steps on the active exterior path (SPEC C5-3) and caps the list after a
 * `skip_to_final` escape or a committed `routesToFinal` pick (SPEC C4.1-9).
 *
 * @param steps - All step definitions.
 * @param committed - Committed answers keyed by step id.
 * @param draftStepId - Current draft step id, when any.
 * @param draft - Draft answers for the current step.
 * @returns Visible steps in order.
 */
export function filterVisibleSteps(
  steps: BranchStep[],
  committed: CommittedAnswers,
  draftStepId?: string,
  draft?: StepAnswers,
): BranchStep[] {
  const activePath = deriveActiveExteriorPath(
    steps,
    committed,
    draftStepId,
    draft,
  );
  const pathFiltered = steps.filter((step) => {
    if (step.path === undefined) {
      return true;
    }
    return activePath !== undefined && step.path === activePath;
  });
  const answersByStep = mergeCommittedDraftAnswers(
    draftStepId !== undefined && draft !== undefined
      ? { committed, draftStepId, draft }
      : { committed },
  );
  return capStepsByRouting(pathFiltered, answersByStep);
}

function indexOfStep(visible: BranchStep[], stepId: string): number {
  return visible.findIndex((step) => step.id === stepId);
}

/**
 * Resolves navigation targets: next, back, resume entry, hub, or final.
 *
 * @param input - Visible steps, direction, commits and skip flag.
 * @returns Navigation target, or undefined when the current step is unknown.
 */
export function resolveAdjacentStep(input: {
  visibleSteps: BranchStep[];
  currentStepId: string;
  direction: "forward" | "back" | "resume";
  skippedToFinal?: boolean;
  committedStepIds?: string[];
}): AdjacentStepResult | undefined {
  if (input.direction === "resume") {
    const committed = new Set(input.committedStepIds ?? []);
    const target = input.visibleSteps.find((step) => !committed.has(step.id));
    return target === undefined
      ? { kind: "final" }
      : { kind: "step", stepId: target.id };
  }

  if (input.skippedToFinal === true && input.direction === "forward") {
    return { kind: "final" };
  }

  const position = indexOfStep(input.visibleSteps, input.currentStepId);
  if (position < 0) {
    return undefined;
  }

  if (input.direction === "back") {
    if (position === 0) {
      return { kind: "hub" };
    }
    const previous = input.visibleSteps[position - 1];
    return previous === undefined
      ? undefined
      : { kind: "step", stepId: previous.id };
  }

  const next = input.visibleSteps[position + 1];
  if (next === undefined) {
    return { kind: "final" };
  }
  return { kind: "step", stepId: next.id };
}

/** Branch page mode for QuestionBoard and SummaryBoard. */
export type QuestionBoardScreen = "step" | "final";

/**
 * Resolves the next UI state after committing the active step.
 *
 * @param input - Branch steps, commits and skip flag.
 * @returns Next screen and step id when staying on a step.
 */
export function resolveStateAfterForwardCommit(input: {
  branch: BranchDocument;
  committed: CommittedAnswers;
  commitStep: BranchStep;
  skippedToFinal: boolean;
}): { screen: QuestionBoardScreen; stepId?: string } {
  const skippedToFinal = input.skippedToFinal;
  const visible = filterVisibleSteps(input.branch.steps, input.committed);
  const adjacent = resolveAdjacentStep({
    visibleSteps: visible,
    currentStepId: input.commitStep.id,
    direction: "forward",
    skippedToFinal,
  });
  if (adjacent?.kind === "final") {
    return { screen: "final" };
  }
  if (adjacent?.kind === "step") {
    return {
      screen: "step",
      stepId: adjacent.stepId,
    };
  }
  return { screen: "final" };
}

/**
 * Resolves UI state when the visitor goes back one step.
 *
 * @param input - Branch, commits and current step id.
 * @returns Hub navigation, prior step, or undefined when unknown.
 */
export function resolveStateAfterBack(input: {
  branch: BranchDocument;
  committed: CommittedAnswers;
  currentStepId: string;
}): { kind: "hub" } | { kind: "step"; stepId: string } | undefined {
  const visible = filterVisibleSteps(input.branch.steps, input.committed);
  const adjacent = resolveAdjacentStep({
    visibleSteps: visible,
    currentStepId: input.currentStepId,
    direction: "back",
  });
  if (adjacent?.kind === "hub") {
    return { kind: "hub" };
  }
  if (adjacent?.kind === "step") {
    return { kind: "step", stepId: adjacent.stepId };
  }
  return undefined;
}

/**
 * Resolves the resume entry step from stored commits.
 *
 * @param input - Branch steps and committed step ids.
 * @returns Resume target step or final screen.
 */
export function resolveResumeEntry(input: {
  branch: BranchDocument;
  committed: CommittedAnswers;
  skippedToFinal?: boolean;
}): { screen: QuestionBoardScreen; stepId?: string } {
  const visible = filterVisibleSteps(input.branch.steps, input.committed);
  const committedIds = Object.keys(input.committed);
  if (input.skippedToFinal === true) {
    return { screen: "final" };
  }
  const adjacent = resolveAdjacentStep({
    visibleSteps: visible,
    currentStepId: visible[0]?.id ?? "",
    direction: "resume",
    committedStepIds: committedIds,
  });
  if (adjacent?.kind === "final") {
    return { screen: "final" };
  }
  if (adjacent?.kind === "step") {
    return { screen: "step", stepId: adjacent.stepId };
  }
  const fallbackId = visible[0]?.id;
  if (fallbackId === undefined) {
    return { screen: "final" };
  }
  return { screen: "step", stepId: fallbackId };
}

/**
 * Seeds draft answers when entering a step from commits (SPEC C4.2-1).
 *
 * @param committed - Stored commits keyed by step id.
 * @param stepId - Step being shown.
 * @returns Draft answers or an empty snapshot.
 */
export function draftAnswersForStep(
  committed: CommittedAnswers,
  stepId: string,
): StepAnswers {
  const stored = committed[stepId];
  if (stored === undefined) {
    return { selected: {}, quantities: {}, measures: {} };
  }
  return {
    selected: { ...stored.selected },
    quantities: { ...stored.quantities },
    measures: { ...stored.measures },
    ...(stored.escapeId !== undefined ? { escapeId: stored.escapeId } : {}),
    ...(stored.prompts !== undefined ? { prompts: { ...stored.prompts } } : {}),
  };
}
