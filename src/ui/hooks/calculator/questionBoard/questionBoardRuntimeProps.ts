/**
 * @file runtime props for QuestionBoard hooks (storage injected by useQuestionBoard).
 */

import type { CalculatorStorageAdapter } from "@/contracts/calculator/persistence";
import type { UseQuestionBoardProps } from "@/contracts/calculator/questionBoardViewModel";

/** Branch hook props with storage injected by {@link useQuestionBoard}. */
export type QuestionBoardRuntimeProps = UseQuestionBoardProps & {
  storage: CalculatorStorageAdapter;
};
