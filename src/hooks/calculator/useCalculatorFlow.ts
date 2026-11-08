/**
 * @file calculator wizard state and navigation.
 */
"use client";

import type { UseCalculatorFlowProps } from "./flow/state/calculatorFlowTypes";
import { useCalculatorFlowState } from "./flow/state/useCalculatorFlowState";

export type { UseCalculatorFlowProps } from "./flow/state/calculatorFlowTypes";

/**
 * Wizard hook for one calculator branch.
 *
 * @param props - Flow definitions, labels, and navigation copy.
 * @returns Branch selection, step navigation, and live estimate state.
 */
export function useCalculatorFlow(props: UseCalculatorFlowProps) {
  return useCalculatorFlowState(props);
}
