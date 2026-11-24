/**
 * @file props for one calculator question step.
 */

import type { ReactNode } from "react";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";

/** View model and handlers for the active calculator step card. */
export type CalculatorStepCardProps = {
  /** Active branch flow, including step count and final-step copy. */
  flow: FlowViewModel;
  /** Step currently on screen. */
  step: FlowViewModel["steps"][number];
  /** Option groups rendered by the organism. */
  children: ReactNode;
  /** Answers, used for the escape selected state. */
  answers: FlowAnswers;
  /** Back button label. */
  backLabelBg: string;
  /** Next button label. */
  nextLabelBg: string;
  /** Whether back navigation is available. */
  canGoBack: boolean;
  /** Whether next navigation is available. */
  canGoNext: boolean;
  /** Progress among visible steps (material branches). */
  stepProgress?: { current: number; total: number };
  /** User clicked Next before required groups were satisfied. */
  attemptedAdvance: boolean;
  /** Toggles an escape choice by id. */
  onEscape: (escapeId: string) => void;
  /** Goes to the previous step. */
  onBack: () => void;
  /** Goes to the next step. */
  onNext: () => void;
};
