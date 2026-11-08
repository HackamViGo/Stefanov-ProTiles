/**
 * @file state and handlers for calculator wizard hook.
 */

import type { UseCalculatorFlowProps } from "./calculatorFlowTypes";
import { useCalculatorFlowCoreState } from "./useCalculatorFlowCoreState";
import { assembleCalculatorWizardReturn } from "./assembleCalculatorWizardReturn";
import { useCalculatorFlowContext } from "../derived/useCalculatorFlowContext";
import { useCalculatorFlowHandlers } from "../handlers/useCalculatorFlowHandlers";
import { useCalculatorWizardStepEffects } from "../effects/useCalculatorWizardStepEffects";

/**
 * Composes wizard state, derived context, and event handlers.
 *
 * @param props - Calculator wizard hook inputs.
 * @returns Public wizard API for CalculatorWorkspace.
 */
export function useCalculatorFlowState(props: UseCalculatorFlowProps) {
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

  useCalculatorWizardStepEffects({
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

  return assembleCalculatorWizardReturn({
    branchId: core.branchId,
    stepIndex: core.stepIndex,
    isFinal: core.isFinal,
    displayAnswers,
    quantityValues: core.quantityValues,
    estimate,
    handlers,
    canGoNext,
    currentStep,
    currentFlow,
    flowDefinition,
  });
}
