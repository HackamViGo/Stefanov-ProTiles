/**
 * @file state and handlers for calculator wizard hook.
 */

import { useState } from "react";
import type { BranchId } from "../../contracts/calculator/flow";
import type { FlowAnswers } from "../../contracts/calculator/answers";
import { emptyFlowAnswers } from "../../contracts/calculator/answers";
import type { UseCalculatorFlowProps } from "./calculatorFlowTypes";
import { quantityStrings } from "./calculatorFlowEstimate";
import { useCalculatorFlowContext } from "./useCalculatorFlowContext";
import { useCalculatorFlowHandlers } from "./useCalculatorFlowHandlers";
import { useCalculatorFlowStepEffects } from "./useCalculatorFlowStepEffects";

/**
 * Composes wizard state, derived context, and event handlers.
 *
 * @param props - Calculator wizard hook inputs.
 * @returns Public wizard API for CalculatorWorkspace.
 */
export function useCalculatorFlowState(props: UseCalculatorFlowProps) {
  const [branchId, setBranchId] = useState<BranchId | null>(
    props.initialBranch ?? null,
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<FlowAnswers>(emptyFlowAnswers());
  const [quantityValues, setQuantityValues] = useState<Record<string, string>>(
    {},
  );
  const [isFinal, setIsFinal] = useState(false);

  const { flowDefinition, currentFlow, currentStep, estimate, canGoNext } =
    useCalculatorFlowContext({
      branchId,
      stepIndex,
      isFinal,
      answers,
      flowDefinitions: props.flowDefinitions,
      flows: props.flows,
      catalog: props.catalog,
      displayLabels: props.displayLabels,
    });

  const stepCount =
    currentFlow !== null && !isFinal ? currentFlow.stepCount : null;

  useCalculatorFlowStepEffects({
    branchId,
    stepIndex,
    isFinal,
    stepCount,
    stepProgressAnnounceBg: props.stepProgressAnnounceBg,
  });

  const handlers = useCalculatorFlowHandlers({
    branchId,
    stepIndex,
    isFinal,
    canGoNext,
    flowDefinition,
    currentStep,
    answers,
    flowDefinitions: props.flowDefinitions,
    setBranchId,
    setStepIndex,
    setAnswers,
    setQuantityValues,
    setIsFinal,
  });

  return {
    branchId,
    stepIndex,
    isFinal,
    answers,
    quantityValues: { ...quantityStrings(answers), ...quantityValues },
    estimate,
    ...handlers,
    canGoNext,
    currentStep,
    currentFlow,
    flowDefinition,
  };
}
