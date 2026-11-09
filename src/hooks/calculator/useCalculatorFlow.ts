/**
 * @file calculator wizard state and navigation.
 */
"use client";

import type { UseCalculatorFlowProps } from "./flow/state/calculatorFlowTypes";
import { useCalculatorFlowCoreState } from "./flow/state/useCalculatorFlowCoreState";
import { useCalculatorFlowContext } from "./flow/derived/useCalculatorFlowContext";
import { useCalculatorFlowHandlers } from "./flow/handlers/useCalculatorFlowHandlers";
import { useCalculatorFlowStepEffects } from "./flow/effects/useCalculatorFlowStepEffects";
import { quantityStrings } from "./flow/derived/calculatorFlowEstimate";

export type { UseCalculatorFlowProps } from "./flow/state/calculatorFlowTypes";

/**
 * Wizard hook for one calculator branch.
 *
 * @param props - Flow definitions, labels, and navigation copy.
 * @returns Branch selection, step navigation, and live estimate state.
 */
export function useCalculatorFlow(props: UseCalculatorFlowProps) {
  const core = useCalculatorFlowCoreState(props.initialBranch);

  const {
    flowDefinition,
    currentFlow,
    currentStep,
    estimate,
    canGoNext,
    displayAnswers,
  } = useCalculatorFlowContext({
    branchId: core.branchId,
    stepIndex: core.stepIndex,
    isFinal: core.isFinal,
    answers: core.answers,
    flowDefinitions: props.flowDefinitions,
    flows: props.flows,
    catalog: props.catalog,
    displayLabels: props.displayLabels,
  });

  useCalculatorFlowStepEffects({
    branchId: core.branchId,
    stepIndex: core.stepIndex,
    isFinal: core.isFinal,
    currentFlow,
    stepProgressAnnounceBg: props.stepProgressAnnounceBg,
  });

  const handlers = useCalculatorFlowHandlers({
    branchId: core.branchId,
    stepIndex: core.stepIndex,
    isFinal: core.isFinal,
    canGoNext,
    flowDefinition,
    currentStep,
    answers: core.answers,
    flowDefinitions: props.flowDefinitions,
    setBranchId: core.setBranchId,
    setStepIndex: core.setStepIndex,
    setAnswers: core.setAnswers,
    setQuantityValues: core.setQuantityValues,
    setIsFinal: core.setIsFinal,
  });

  return {
    branchId: core.branchId,
    stepIndex: core.stepIndex,
    isFinal: core.isFinal,
    answers: displayAnswers,
    quantityValues: {
      ...quantityStrings(displayAnswers),
      ...core.quantityValues,
    },
    estimate,
    ...handlers,
    canGoNext,
    currentStep,
    currentFlow,
    flowDefinition,
  };
}
