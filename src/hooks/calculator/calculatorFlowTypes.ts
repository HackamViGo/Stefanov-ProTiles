/**
 * @file types for calculator wizard hook props.
 */

import type { BranchId, FlowDefinition } from "../../contracts/calculator/flow";
import type { FlowAnswers } from "../../contracts/calculator/answers";
import type {
  CalculatorCatalog,
  CalculatorDisplayLabels,
} from "../../contracts/calculator/catalog";
import type { FlowViewModel } from "../../contracts/calculator/viewModels";

/** React state updaters shared by wizard navigation helpers. */
export type CalculatorWizardStateSetters = {
  /** Sets the active branch id. */
  setBranchId: (value: BranchId | null) => void;
  /** Updates the current step index. */
  setStepIndex: (update: (index: number) => number) => void;
  /** Merges flow answers. */
  setAnswers: (update: (prev: FlowAnswers) => FlowAnswers) => void;
  /** Updates raw quantity text fields. */
  setQuantityValues: (
    update: (prev: Record<string, string>) => Record<string, string>,
  ) => void;
  /** Toggles the final-offer screen. */
  setIsFinal: (value: boolean) => void;
};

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
