/**
 * @file step list and navigation helpers (SPEC §3–5, §4.2).
 */

import { parseBranchDocument } from "./branchSchema";
import type {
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

/**
 * Keeps steps on the active exterior path (SPEC C5-3).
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
  return steps.filter((step) => {
    if (step.path === undefined) {
      return true;
    }
    return activePath !== undefined && step.path === activePath;
  });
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
