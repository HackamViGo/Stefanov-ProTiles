/**
 * @file wraps selection handlers to clear nudge UI.
 */

import { useCallback } from "react";

/**
 * Adds nudge reset to wizard select and quantity callbacks.
 *
 * @param input - Core handlers and nudge clear callback.
 * @returns Wrapped select and setQuantity handlers.
 */
export function useCalculatorFlowNudgeHandlers(input: {
  clearNudge: () => void;
  select: (groupId: string, optionId: string, exclusive: boolean) => void;
  setQuantity: (optionId: string, value: string | null) => void;
}): {
  select: (groupId: string, optionId: string, exclusive: boolean) => void;
  setQuantity: (optionId: string, value: string | null) => void;
} {
  const select = useCallback(
    (groupId: string, optionId: string, exclusive: boolean) => {
      input.clearNudge();
      input.select(groupId, optionId, exclusive);
    },
    [input],
  );

  const setQuantity = useCallback(
    (optionId: string, value: string | null) => {
      input.clearNudge();
      input.setQuantity(optionId, value);
    },
    [input],
  );

  return { select, setQuantity };
}
