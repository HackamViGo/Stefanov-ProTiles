/**
 * @file memoized exclusive-group normalization for wizard answers.
 */

import { useMemo } from "react";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import { coerceExclusiveGroupSelections } from "@/contracts/calculator/groupSelection";

/**
 * Memoizes exclusive-group normalization for UI and estimates.
 *
 * @param flowDefinition - Active branch definition or null before pick.
 * @param answers - Raw wizard answers from state.
 * @returns Answers with exclusive groups trimmed to one option.
 */
export function useCoercedCalculatorAnswers(
  flowDefinition: FlowDefinition | null,
  answers: FlowAnswers,
): FlowAnswers {
  return useMemo(
    () =>
      flowDefinition !== null
        ? coerceExclusiveGroupSelections(flowDefinition, answers)
        : answers,
    [flowDefinition, answers],
  );
}
