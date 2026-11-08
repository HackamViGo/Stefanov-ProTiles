/**
 * @file pure advance after a prompt answer.
 */

import type { FlowDefinition } from "../../contracts/calculator/flow";
import type { FlowAnswers } from "../../contracts/calculator/answers";
import type { PromptDefinition } from "../../contracts/calculator/flow";
import { promptTriggeredByQuantities } from "../../contracts/calculator/flowPrompt";
import { advanceCalculatorStep } from "./useCalculatorFlowNavigation";
import type { CalculatorWizardStateSetters } from "./calculatorFlowTypes";

/**
 * Whether Next should block on an unanswered prompt.
 */
function shouldOpenPromptOnNext(
  prompt: PromptDefinition | undefined,
  answers: FlowAnswers,
): boolean {
  return (
    prompt !== undefined &&
    promptTriggeredByQuantities(prompt, answers) &&
    answers.prompts[prompt.id] === undefined
  );
}

/**
 * Applies a prompt answer and advances the wizard.
 */
/**
 * Applies a prompt answer and advances the wizard.
 *
 * @param input - Active prompt, answer, and wizard setters.
 */
export function advanceAfterPromptAnswer(input: {
  active: PromptDefinition;
  answer: "yes" | "no";
  answers: FlowAnswers;
  flowDefinition: FlowDefinition;
  stepIndex: number;
  setAnswers: CalculatorWizardStateSetters["setAnswers"];
  setStepIndex: CalculatorWizardStateSetters["setStepIndex"];
  setIsFinal: CalculatorWizardStateSetters["setIsFinal"];
}): void {
  const merged: FlowAnswers = {
    ...input.answers,
    prompts: { ...input.answers.prompts, [input.active.id]: input.answer },
  };
  input.setAnswers(() => merged);
  advanceCalculatorStep({
    flowDefinition: input.flowDefinition,
    answers: merged,
    stepIndex: input.stepIndex,
    setIsFinal: input.setIsFinal,
    setStepIndex: input.setStepIndex,
  });
}

/**
 * Advances the wizard when no prompt blocks Next.
 */
/**
 * Attempts Next; opens the step prompt when required.
 *
 * @param input - Wizard state, prompt UI setter, and step prompt.
 */
export function runTryAdvanceWithPrompt(input: {
  canGoNext: boolean;
  flowDefinition: FlowDefinition | null;
  answers: FlowAnswers;
  stepIndex: number;
  clearAdvanceTimer: () => void;
  stepPrompt: PromptDefinition | undefined;
  setOpenPrompt: (prompt: PromptDefinition | null) => void;
  setStepIndex: CalculatorWizardStateSetters["setStepIndex"];
  setIsFinal: CalculatorWizardStateSetters["setIsFinal"];
}): void {
  if (!input.canGoNext || input.flowDefinition === null) {
    return;
  }
  input.clearAdvanceTimer();
  if (shouldOpenPromptOnNext(input.stepPrompt, input.answers)) {
    input.setOpenPrompt(input.stepPrompt ?? null);
    return;
  }
  runWizardAdvance({
    flowDefinition: input.flowDefinition,
    answers: input.answers,
    stepIndex: input.stepIndex,
    setStepIndex: input.setStepIndex,
    setIsFinal: input.setIsFinal,
  });
}

function runWizardAdvance(input: {
  flowDefinition: FlowDefinition;
  answers: FlowAnswers;
  stepIndex: number;
  setStepIndex: CalculatorWizardStateSetters["setStepIndex"];
  setIsFinal: CalculatorWizardStateSetters["setIsFinal"];
}): void {
  advanceCalculatorStep({
    flowDefinition: input.flowDefinition,
    answers: input.answers,
    stepIndex: input.stepIndex,
    setIsFinal: input.setIsFinal,
    setStepIndex: input.setStepIndex,
  });
}
