/**
 * @file types for calculator wizard hook props.
 */

import type { BranchId, FlowDefinition } from "@/contracts/calculator/flow";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type {
  CalculatorCatalog,
  CalculatorDisplayLabels,
} from "@/contracts/calculator/catalog";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";

/** Updates raw calculator quantity text fields. */
export type QuantityValuesSetter = (
  update: (prev: Record<string, string>) => Record<string, string>,
) => void;

/** React state updaters shared by wizard navigation helpers. */
export type CalculatorWizardStateSetters = {
  /** Sets the active branch id. */
  setBranchId: (value: BranchId | null) => void;
  /** Updates the current step index. */
  setStepIndex: (update: (index: number) => number) => void;
  /** Merges flow answers. */
  setAnswers: (update: (prev: FlowAnswers) => FlowAnswers) => void;
  /** Updates raw quantity text fields. */
  setQuantityValues: QuantityValuesSetter;
  /** Toggles the final-offer screen. */
  setIsFinal: (value: boolean) => void;
};

/** Shared context describing the active calculator Step. */
export type CalculatorFlowStepContext = {
  /** Active step index. */
  stepIndex: number;
  /** Whether the Next action is currently available. */
  canGoNext: boolean;
  /** Active branch definition. */
  flowDefinition: FlowDefinition | null;
  /** Active step view model. */
  currentStep: FlowViewModel["steps"][number] | null;
  /** Current calculator answers. */
  answers: FlowAnswers;
};

/**
 * Selects the shared active-Step context from a larger wizard input.
 *
 * @param input - Wizard input containing the active Step context.
 * @returns The narrow active-Step context.
 */
export function pickCalculatorFlowStepContext(
  input: CalculatorFlowStepContext,
): CalculatorFlowStepContext {
  return {
    stepIndex: input.stepIndex,
    canGoNext: input.canGoNext,
    flowDefinition: input.flowDefinition,
    currentStep: input.currentStep,
    answers: input.answers,
  };
}

/** Inputs for prompt and nudge advance handling. */
export type CalculatorFlowAdvanceInput = CalculatorFlowStepContext &
  Pick<
    CalculatorWizardStateSetters,
    "setAnswers" | "setStepIndex" | "setIsFinal"
  > & {
    /** Cancels a pending auto-advance timer. */
    clearAdvanceTimer: () => void;
  };

/** Inputs for the calculator prompt state hook. */
export type CalculatorFlowPromptInput = CalculatorFlowStepContext & {
  /** Returns whether a nudge currently blocks advance. */
  shouldBlockAdvanceForNudge: () => boolean;
  /** Marks that the user attempted to advance. */
  markAttemptedAdvance: () => void;
  /** Updates calculator answers. */
  setAnswers: CalculatorWizardStateSetters["setAnswers"];
  /** Updates the active step index. */
  setStepIndex: CalculatorWizardStateSetters["setStepIndex"];
  /** Opens or closes the final Offer. */
  setIsFinal: CalculatorWizardStateSetters["setIsFinal"];
  /** Cancels a pending auto-advance timer. */
  clearAdvanceTimer: () => void;
};

/** Inputs for answer and quantity state updates. */
export type CalculatorFlowAnswerState = {
  /** Replaces calculator answers from a previous-state updater. */
  setAnswers: (update: (prev: FlowAnswers) => FlowAnswers) => void;
  /** Replaces quantity draft strings from a previous-state updater. */
  setQuantityValues: QuantityValuesSetter;
  /** Syncs prompt answers after a selection or quantity change. */
  syncPromptAnswers: (next: FlowAnswers) => FlowAnswers;
};

/** Inputs for composed calculator event handlers. */
export type CalculatorFlowHandlersInput = CalculatorFlowStepContext & {
  /** Active branch id. */
  branchId: BranchId | null;
  /** Whether the final Offer is open. */
  isFinal: boolean;
  /** All parsed branch definitions. */
  flowDefinitions: Record<BranchId, FlowDefinition>;
} & CalculatorWizardStateSetters;

/** Inputs required to run the calculator wizard hook. */
export type UseCalculatorFlowProps = {
  /** Parsed flow definitions keyed by branch. */
  flowDefinitions: Record<BranchId, FlowDefinition>;
  /** View models built for each branch. */
  flows: Record<BranchId, FlowViewModel>;
  /** Pricing catalog for estimates. */
  catalog: CalculatorCatalog;
  /** Display labels for badges and units. */
  displayLabels: CalculatorDisplayLabels;
  /** Optional deep-link branch from query. */
  initialBranch?: BranchId;
  /** Back button label copy. */
  backLabelBg: string;
  /** Next button label copy. */
  nextLabelBg: string;
  /** U13 polite live region template with `{current}` and `{total}`. */
  stepProgressAnnounceBg: string;
};
