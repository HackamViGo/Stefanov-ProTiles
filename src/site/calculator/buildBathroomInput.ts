/**
 * @file maps bathroom flow answers to calculator input.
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
 *
 * @param step - Current bathroom flow step index.
 * @returns True when the step has enough answers to continue.
 */
export function canAdvanceBathroomStep(step: number): boolean {
  return step === 1 || step === 2;
}
