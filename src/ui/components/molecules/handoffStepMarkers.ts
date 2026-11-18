/**
 * @file aria and done markers for calculator hand-off progress steps.
 */

/**
 * Whether a step is marked complete (step index 0).
 *
 * @param stepIndex - Zero-based step index.
 * @returns `true` for the calculator step.
 */
export function handoffStepIsDone(stepIndex: number): boolean {
  return stepIndex === 0;
}

/**
 * Value for `aria-current` on the active progress step.
 *
 * @param stepIndex - Zero-based step index.
 * @returns `"step"` for the current step or `undefined`.
 */
export function handoffStepAriaCurrent(stepIndex: number): "step" | undefined {
  return stepIndex === 1 ? "step" : undefined;
}
