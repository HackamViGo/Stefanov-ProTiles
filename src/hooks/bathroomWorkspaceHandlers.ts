/**
 * @file pure handlers for bathroom calculator workspace state.
 */

import {
  applyBathroomFloorBand,
  applyBathroomTilePackage,
  createDefaultBathroomAnswers,
} from "../contracts/calculator/bathroomFlow";
import type { BathroomFlowAnswers } from "../contracts/calculator/types";

type BathroomWorkspaceSetters = {
  setCategoryId: (value: string | null) => void;
  setStep: (value: number | ((prev: number) => number)) => void;
  setAnswers: (
    value:
      | BathroomFlowAnswers
      | ((prev: BathroomFlowAnswers) => BathroomFlowAnswers),
  ) => void;
};

/**
 * Creates category and step handlers for the bathroom calculator workspace.
 *
 * @param setters - React state setters for category, step, and answers.
 * @returns Handlers wired to the bathroom flow steps.
 */
export function createBathroomWorkspaceHandlers(
  setters: BathroomWorkspaceSetters,
): {
  resetBathroomFlow: () => void;
  selectCategory: (id: string, enabled: boolean) => void;
  applyFloorBand: (id: BathroomFlowAnswers["floorBandId"]) => void;
  applyTilePackage: (id: BathroomFlowAnswers["tilePackageNote"]) => void;
  backToCategories: () => void;
} {
  function resetBathroomFlow(): void {
    setters.setStep(1);
    setters.setAnswers(createDefaultBathroomAnswers());
  }

  function selectCategory(id: string, enabled: boolean): void {
    if (!enabled) return;
    setters.setCategoryId(id);
    if (id === "bathroom") resetBathroomFlow();
  }

  function applyFloorBand(id: BathroomFlowAnswers["floorBandId"]): void {
    setters.setAnswers((current) => applyBathroomFloorBand(current, id));
  }

  function applyTilePackage(id: BathroomFlowAnswers["tilePackageNote"]): void {
    setters.setAnswers((current) => applyBathroomTilePackage(current, id));
  }

  function backToCategories(): void {
    setters.setCategoryId(null);
  }

  return {
    resetBathroomFlow,
    selectCategory,
    applyFloorBand,
    applyTilePackage,
    backToCategories,
  };
}
