/**
 * @file client state for the bathroom calculator workspace.
 */
"use client";

import { useState } from "react";
import { createDefaultBathroomAnswers } from "../contracts/calculator/bathroomFlow";
import type { BathroomFlowCopyViewModel } from "../contracts/calculator/bathroomFlowCopy";
import type {
  BathroomFlowAnswers,
  CalculatorCatalogSnapshot,
} from "../contracts/calculator/types";
import { createBathroomWorkspaceHandlers } from "./bathroomWorkspaceHandlers";
import { useBathroomEstimateDisplay } from "./useBathroomEstimateDisplay";

/**
 * Holds bathroom flow UI state and loads estimate display via a server action.
 *
 * @param catalog - Pricing catalog snapshot from the page loader.
 * @param bathroom - Bathroom flow copy including estimate labels.
 * @returns Workspace state, estimate display, and step handlers.
 */
export function useBathroomCalculatorWorkspace(
  catalog: CalculatorCatalogSnapshot,
  bathroom: Pick<BathroomFlowCopyViewModel, "estimate">,
): {
  categoryId: string | null;
  step: number;
  answers: BathroomFlowAnswers;
  estimateDisplay: ReturnType<
    typeof useBathroomEstimateDisplay
  >["estimateDisplay"];
  estimateLoading: boolean;
  selectCategory: (id: string, enabled: boolean) => void;
  resetBathroomFlow: () => void;
  setStep: (value: number | ((prev: number) => number)) => void;
  applyFloorBand: (id: BathroomFlowAnswers["floorBandId"]) => void;
  applyTilePackage: (id: BathroomFlowAnswers["tilePackageNote"]) => void;
  backToCategories: () => void;
} {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<BathroomFlowAnswers>(() =>
    createDefaultBathroomAnswers(),
  );
  const { estimateDisplay, estimateLoading } = useBathroomEstimateDisplay({
    catalog,
    estimateCopy: bathroom.estimate,
    categoryId,
    step,
    answers,
  });

  const handlers = createBathroomWorkspaceHandlers({
    setCategoryId,
    setStep,
    setAnswers,
  });

  return {
    categoryId,
    step,
    answers,
    estimateDisplay,
    estimateLoading,
    selectCategory: handlers.selectCategory,
    resetBathroomFlow: handlers.resetBathroomFlow,
    setStep,
    applyFloorBand: handlers.applyFloorBand,
    applyTilePackage: handlers.applyTilePackage,
    backToCategories: handlers.backToCategories,
  };
}
