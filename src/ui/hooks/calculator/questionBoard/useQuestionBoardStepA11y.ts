/**
 * @file step-change focus and progress live region (SPEC C4.1-13).
 */
"use client";

import { useEffect, useRef } from "react";

/**
 * Moves focus to the step title and updates the polite live region on step change.
 *
 * @param input - Progress index, announce copy, and active question id text.
 * @returns Refs for the title and live region nodes.
 */
export function useQuestionBoardStepA11y(input: {
  progressCurrent: number;
  questionBg: string;
  announce: string;
}) {
  const stepRef = useRef<HTMLElement>(null);
  const liveRef = useRef<HTMLSpanElement>(null);
  const previousStepKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const stepKey = `${String(input.progressCurrent)}:${input.questionBg}`;
    if (previousStepKeyRef.current === null) {
      previousStepKeyRef.current = stepKey;
      return;
    }
    if (previousStepKeyRef.current === stepKey) {
      return;
    }
    previousStepKeyRef.current = stepKey;
    stepRef.current
      ?.querySelector<HTMLElement>(".calculator-step__question")
      ?.focus({ preventScroll: true });
    if (liveRef.current !== null) {
      liveRef.current.textContent = input.announce;
    }
  }, [input.progressCurrent, input.questionBg, input.announce]);

  return { stepRef, liveRef };
}
