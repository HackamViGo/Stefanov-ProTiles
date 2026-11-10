/**
 * @file calculator wizard state and navigation.
 */
"use client";

import { useState } from "react";
import type { BranchId } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { emptyFlowAnswers } from "@/contracts/calculator/answers";
import type { UseCalculatorFlowProps } from "./flow/state/calculatorFlowTypes";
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
  const [branchId, setBranchId] = useState<BranchId | null>(
    props.initialBranch ?? null,
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<FlowAnswers>(emptyFlowAnswers());
  const [quantityValues, setQuantityValues] = useState<Record<string, string>>(
    {},
  );
  const [isFinal, setIsFinal] = useState(false);

  const {
    flowDefinition,
    currentFlow,
    currentStep,
    estimate,
    canGoNext,
    displayAnswers,
  } = useCalculatorFlowContext({
    branchId,
    stepIndex,
    isFinal,
    answers,
    flowDefinitions: props.flowDefinitions,
    flows: props.flows,
    catalog: props.catalog,
    displayLabels: props.displayLabels,
  });

  useCalculatorFlowStepEffects({
    branchId,
    stepIndex,
    isFinal,
    currentFlow,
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
    answers: displayAnswers,
    quantityValues: {
      ...quantityStrings(displayAnswers),
      ...quantityValues,
    },
    estimate,
    ...handlers,
    canGoNext,
    currentStep,
    currentFlow,
    flowDefinition,
  };
}
