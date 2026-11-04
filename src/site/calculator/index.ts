/**
 * @file UI-LOGIC-DATA.md — calculator Logic entry points.
 */

export { calculateBathroomEstimate } from "./calculateBathroomEstimate";
export {
  applyBathroomFloorBand,
  applyBathroomTilePackage,
  buildBathroomCalculatorInput,
  canAdvanceBathroomStep,
  createDefaultBathroomAnswers,
} from "./buildBathroomInput";
export type {
  BathroomFlowAnswers,
  CalculatorCatalogSnapshot,
  FlowChoiceOption,
  PricingEstimate,
} from "./calculatorTypes";
export { formatPricingEstimateDisplay } from "./formatEstimateDisplay";
export { loadCalculatorPage } from "./loadCalculatorPage";
