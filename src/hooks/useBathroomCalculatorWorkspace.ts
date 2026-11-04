/**
 * @file UI-LOGIC-DATA.md — client state for the bathroom calculator workspace.
 */
"use client";

import { useState } from "react";
import {
  applyBathroomFloorBand,
  applyBathroomTilePackage,
  createDefaultBathroomAnswers,
} from "../contracts/calculator/bathroomFlow";
import type { BathroomFlowAnswers } from "../contracts/calculator/types";
import type { CalculatorCatalogSnapshot } from "../contracts/calculator/types";
import { useBathroomEstimateDisplay } from "./useBathroomEstimateDisplay";

/**
 * Holds bathroom flow UI state and loads estimate display via a server action.
 */
export function useBathroomCalculatorWorkspace(
  catalog: CalculatorCatalogSnapshot,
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
  const { estimateDisplay, estimateLoading } = useBathroomEstimateDisplay(
    catalog,
    categoryId,
    step,
    answers,
  );

  function resetBathroomFlow(): void {
    setStep(1);
    setAnswers(createDefaultBathroomAnswers());
  }

  function selectCategory(id: string, enabled: boolean): void {
    if (!enabled) return;
    setCategoryId(id);
    if (id === "bathroom") resetBathroomFlow();
  }

  function applyFloorBand(id: BathroomFlowAnswers["floorBandId"]): void {
    setAnswers((current) => applyBathroomFloorBand(current, id));
  }

  function applyTilePackage(id: BathroomFlowAnswers["tilePackageNote"]): void {
    setAnswers((current) => applyBathroomTilePackage(current, id));
  }

  function backToCategories(): void {
    setCategoryId(null);
  }

  return {
    categoryId,
    step,
    answers,
    estimateDisplay,
    estimateLoading,
    selectCategory,
    resetBathroomFlow,
    setStep,
    applyFloorBand,
    applyTilePackage,
    backToCategories,
  };
}
