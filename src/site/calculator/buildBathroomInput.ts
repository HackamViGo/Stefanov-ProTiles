/**
 * @file UI-LOGIC-DATA.md — maps bathroom flow answers to calculator input.
 */

export {
  applyBathroomFloorBand,
  applyBathroomTilePackage,
  bathroomFloorAreaFromBand,
  buildBathroomCalculatorInput,
  createDefaultBathroomAnswers,
} from "../../contracts/calculator/bathroomFlow";

/**
 * Returns whether the user can advance from a step.
 */
export function canAdvanceBathroomStep(step: number): boolean {
  return step === 1 || step === 2;
}
