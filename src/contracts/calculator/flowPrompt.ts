/**
 * @file step prompt helpers for debris and similar modals.
 */

import type { FlowAnswers } from "./answers";
import type { FlowDefinition, PromptDefinition } from "./flow";

/**
 * Whether any watched quantity option is positive.
 *
 * @param prompt - Step prompt definition.
 * @param answers - Current wizard answers.
 * @returns True when the prompt should be offered.
 */
export function promptTriggeredByQuantities(
  prompt: PromptDefinition,
  answers: FlowAnswers,
): boolean {
  return prompt.watch.some(
    (optionId) => (answers.quantities[optionId] ?? 0) > 0,
  );
}

/**
 * Drops prompt answers when watched quantities are all zero.
 *
 * @param flow - Parsed flow definition.
 * @param answers - Wizard answers to normalize.
 * @returns Answers with stale prompt ids removed.
 */
export function prunePromptAnswers(
  flow: FlowDefinition,
  answers: FlowAnswers,
): FlowAnswers {
  if (Object.keys(answers.prompts).length === 0) {
    return answers;
  }
  let nextPrompts = { ...answers.prompts };
  let changed = false;
  for (const step of flow.steps) {
    const prompt = step.prompt;
    if (prompt === undefined) {
      continue;
    }
    if (
      nextPrompts[prompt.id] !== undefined &&
      !promptTriggeredByQuantities(prompt, answers)
    ) {
      nextPrompts = Object.fromEntries(
        Object.entries(nextPrompts).filter(([key]) => key !== prompt.id),
      );
      changed = true;
    }
  }
  return changed ? { ...answers, prompts: nextPrompts } : answers;
}
