/**
 * @file serialisable calculator answers for estimateFlow.
 * @see ../../../../UI-LOGIC-DATA.md
 */

/** Client-side answers for one flow run. */
export type FlowAnswers = {
  /** groupId to selected option ids. */
  selected: Record<string, string[]>;
  /** optionId to positive quantity. */
  quantities: Record<string, number>;
  /** Triggered escape ids. */
  escapes: string[];
  /** Answered step prompts (e.g. debris haul). */
  prompts: Record<string, "yes" | "no">;
};

/**
 * Empty answers for a new flow run.
 *
 * @returns Fresh flow answer state.
 */
export function emptyFlowAnswers(): FlowAnswers {
  return { selected: {}, quantities: {}, escapes: [], prompts: {} };
}
