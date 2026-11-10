/**
 * @file props for the calculator workspace column molecule.
 */

import type {
  EstimateViewModel,
  FlowViewModel,
} from "@/contracts/calculator/viewModels";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { BranchId, FlowDefinition } from "@/contracts/calculator/flow";
import type { CalculatorPageViewModel } from "@/contracts/calculator/calculatorPage";
import type { StepScreen } from "@/ui/hooks/calculator/workspace/calculatorResolveStepScreen";

/** Wizard state and callbacks for the workspace column. */
export type CalculatorWorkspaceBodyProps = {
  /** Page hero, picker, and step chrome copy. */
  copy: CalculatorPageViewModel["copy"];
  /** Catalog badge labels for the offer panel. */
  displayLabels: CalculatorPageViewModel["displayLabels"];
  /** Back navigation button label. */
  backLabelBg: string;
  /** Next / continue button label. */
  nextLabelBg: string;
  /** Active branch or null on category picker. */
  branchId: BranchId | null;
  /** Loaded flow view model for the active branch. */
  activeFlow: FlowViewModel | null;
  /** Parsed flow for the active branch. */
  flowDefinition: FlowDefinition | null;
  /** Current step screen, or null on picker or final. */
  stepScreen: StepScreen | null;
  /** Whether the wizard shows the final offer screen. */
  isFinal: boolean;
  /** Selected options, quantities, and escape state. */
  answers: FlowAnswers;
  /** Raw quantity field strings keyed by option id. */
  quantityValues: Record<string, string>;
  /** Zero-based index of the active question step. */
  stepIndex: number;
  /** Whether Continue is allowed on the current step. */
  canGoNext: boolean;
  /** Live estimate for the offer column. */
  estimate: EstimateViewModel;
  /** Handler when the user picks a category card. */
  onChooseBranch: (branch: BranchId) => void;
  /** Handler when the user selects a choice or toggle option. */
  onSelect: (groupId: string, optionId: string, exclusive: boolean) => void;
  /** Handler when a quantity card value changes. */
  onQuantity: (optionId: string, value: string | null) => void;
  /** Handler when the user triggers a step escape. */
  onEscape: (escapeId: string) => void;
  /** Handler for Back (step, final, or picker). */
  onBack: () => void;
  /** Handler for Continue / auto-advance. */
  onNext: () => void;
  /** Handler to restart the wizard on the same branch. */
  onRestart: () => void;
  /** Handler to open the contacts inquiry hand-off. */
  onInquiry: () => void;
  /** Handler for the mobile offer shortcut link. */
  onOfferShortcut: () => void;
  /** Public phone for final-screen channels, or null. */
  contactPhone: CalculatorPageViewModel["contactPhone"];
};
