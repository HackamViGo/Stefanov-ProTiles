/**
 * @file tracks a failed Next click for required-group validation UI.
 */

import { useCallback, useState } from "react";

/**
 * Remembers when the user clicked Next before the step was satisfied.
 *
 * @param stepIndex - Active wizard step (resets the flag on change).
 * @returns Attempt flag and setters for the UI.
 */
export function useCalculatorAdvanceAttempt(stepIndex: number): {
  attemptedAdvance: boolean;
  markAttemptedAdvance: () => void;
  clearAdvanceAttempt: () => void;
} {
  const [bundle, setBundle] = useState({
    stepIndex,
    attemptedAdvance: false,
  });

  if (bundle.stepIndex !== stepIndex) {
    setBundle({ stepIndex, attemptedAdvance: false });
  }

  const attemptedAdvance =
    bundle.stepIndex === stepIndex ? bundle.attemptedAdvance : false;

  const markAttemptedAdvance = useCallback(() => {
    setBundle((prev) =>
      prev.stepIndex === stepIndex
        ? { ...prev, attemptedAdvance: true }
        : { stepIndex, attemptedAdvance: true },
    );
  }, [stepIndex]);

  const clearAdvanceAttempt = useCallback(() => {
    setBundle((prev) => ({ ...prev, attemptedAdvance: false }));
  }, []);

  return { attemptedAdvance, markAttemptedAdvance, clearAdvanceAttempt };
}
