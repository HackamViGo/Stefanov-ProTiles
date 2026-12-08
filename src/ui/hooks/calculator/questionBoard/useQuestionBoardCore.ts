/**
 * @file wizard state, derived models and resume hydration.
 */
"use client";

import { useQuestionBoardDerived } from "./useQuestionBoardDerived";
import { useQuestionBoardWizardState } from "./useQuestionBoardWizardState";
import type { QuestionBoardRuntimeProps } from "./questionBoardRuntimeProps";

/**
 * Core wizard state and resume read for useQuestionBoard.
 *
 * @param props - Branch loader output and storage adapter.
 * @returns Committed answers, draft state and summary view model.
 */
export function useQuestionBoardCore(props: QuestionBoardRuntimeProps) {
  const wizard = useQuestionBoardWizardState(props);
  const derived = useQuestionBoardDerived(props, wizard);
  return { ...wizard, ...derived };
}
