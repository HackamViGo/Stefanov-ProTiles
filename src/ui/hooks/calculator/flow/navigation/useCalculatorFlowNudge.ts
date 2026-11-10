/**
 * @file soft-required group warning on first Next attempt.
 */

import { useCallback, useMemo, useState } from "react";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { resolveStepNudgeGroups } from "@/contracts/calculator/resolveStepNudgeGroups";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import { findBlockingNudge } from "./calculatorFlowNudgeAdvance";

type NudgeBundle = {
  stepIndex: number;
  showGroupId: string | undefined;
  consumedGroupIds: Record<string, true>;
};

/**
 * Tracks nudge state for the active step.
 *
 * @param input - Step index, flow, and answers.
 * @returns Nudge UI flags and advance blocker.
 */
export function useCalculatorFlowNudge(input: {
  stepIndex: number;
  flowDefinition: FlowDefinition | null;
  currentStep: FlowViewModel["steps"][number] | null;
  answers: FlowAnswers;
}): {
  nudgeGroupId: string | undefined;
  nudgePromptBg: string | undefined;
  clearNudge: () => void;
  shouldBlockAdvanceForNudge: () => boolean;
} {
  const [bundle, setBundle] = useState<NudgeBundle>(() => ({
    stepIndex: input.stepIndex,
    showGroupId: undefined,
    consumedGroupIds: {},
  }));

  if (bundle.stepIndex !== input.stepIndex) {
    setBundle({
      stepIndex: input.stepIndex,
      showGroupId: undefined,
      consumedGroupIds: {},
    });
  }

  const stepDef =
    input.flowDefinition !== null && input.currentStep !== null
      ? input.flowDefinition.steps[input.currentStep.index]
      : undefined;
  const nudges = useMemo(
    () => (stepDef !== undefined ? resolveStepNudgeGroups(stepDef) : []),
    [stepDef],
  );

  const active =
    bundle.stepIndex === input.stepIndex
      ? bundle
      : {
          stepIndex: input.stepIndex,
          showGroupId: undefined,
          consumedGroupIds: {},
        };

  const activeNudge = nudges.find(
    (nudge) => nudge.groupId === active.showGroupId,
  );

  const clearNudge = useCallback(() => {
    setBundle((prev) => ({ ...prev, showGroupId: undefined }));
  }, []);

  const shouldBlockAdvanceForNudge = useCallback(() => {
    if (stepDef === undefined) {
      return false;
    }
    const blocking = findBlockingNudge({
      step: stepDef,
      nudges,
      answers: input.answers,
      consumedGroupIds: active.consumedGroupIds,
    });
    if (blocking === undefined) {
      setBundle((prev) => ({ ...prev, showGroupId: undefined }));
      return false;
    }
    setBundle((prev) => ({
      ...prev,
      showGroupId: blocking.groupId,
      consumedGroupIds: { ...prev.consumedGroupIds, [blocking.groupId]: true },
    }));
    return true;
  }, [active.consumedGroupIds, input.answers, nudges, stepDef]);

  return {
    nudgeGroupId: active.showGroupId,
    nudgePromptBg: activeNudge?.promptBg,
    clearNudge,
    shouldBlockAdvanceForNudge,
  };
}
