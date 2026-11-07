/**
 * @file calculator wizard state and navigation.
 */
"use client";

import type { UseCalculatorFlowProps } from "./calculatorFlowTypes";
import { useCalculatorFlowState } from "./useCalculatorFlowState";

export type { UseCalculatorFlowProps } from "./calculatorFlowTypes";

/**
 * Wizard hook for one calculator branch.
 *
 * @param props - Flow definitions, labels, and navigation copy.
 * @returns Branch selection, step navigation, and live estimate state.
 */
export function useCalculatorFlow(props: UseCalculatorFlowProps) {
  return useCalculatorFlowState(props);
}
