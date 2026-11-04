/**
 * @file UI-LOGIC-DATA.md — maps bathroom flow answers to calculator input.
 */

import type {
  BathroomCalculatorInput,
  BathroomFlowAnswers,
  QuotationFlagCode,
} from "./calculatorTypes";

const FLOOR_BAND_AREA: Record<BathroomFlowAnswers["floorBandId"], number> = {
  small: 3.5,
  medium: 5,
  large: 7,
};

const TILE_PACKAGE_FLAGS: Record<
  BathroomFlowAnswers["tilePackageNote"],
  QuotationFlagCode | undefined
> = {
  standard: undefined,
  large_format: "T06",
  xxl: "T07",
  epoxy_grout: "F02",
};

/**
 * Returns representative floor area for a band (matches PRO calculator bands).
 */
export function bathroomFloorAreaFromBand(
  bandId: BathroomFlowAnswers["floorBandId"],
): number {
  return FLOOR_BAND_AREA[bandId];
}

function buildQuotationFlags(
  answers: BathroomFlowAnswers,
): QuotationFlagCode[] {
  const flags = new Set<QuotationFlagCode>(answers.quotationFlags);
  const packageFlag = TILE_PACKAGE_FLAGS[answers.tilePackageNote];
  if (packageFlag) flags.add(packageFlag);
  return [...flags];
}

/**
 * Builds calculator input from bathroom flow answers.
 */
export function buildBathroomCalculatorInput(
  answers: BathroomFlowAnswers,
): BathroomCalculatorInput {
  const quotationFlags = buildQuotationFlags(answers);
  return {
    mode: "bathroom_package",
    floorAreaM2: answers.floorAreaM2,
    ...(quotationFlags.length > 0 ? { quotationFlags } : {}),
  };
}

/**
 * Applies a floor band choice and syncs floor area.
 */
export function applyBathroomFloorBand(
  current: BathroomFlowAnswers,
  bandId: BathroomFlowAnswers["floorBandId"],
): BathroomFlowAnswers {
  return {
    ...current,
    floorBandId: bandId,
    floorAreaM2: bathroomFloorAreaFromBand(bandId),
  };
}

/**
 * Applies a tile package choice.
 */
export function applyBathroomTilePackage(
  current: BathroomFlowAnswers,
  tilePackageNote: BathroomFlowAnswers["tilePackageNote"],
): BathroomFlowAnswers {
  return { ...current, tilePackageNote };
}

/**
 * Default answers for a new bathroom flow session.
 */
export function createDefaultBathroomAnswers(): BathroomFlowAnswers {
  const floorBandId = "medium";
  return {
    floorBandId,
    floorAreaM2: bathroomFloorAreaFromBand(floorBandId),
    tilePackageNote: "standard",
    quotationFlags: [],
  };
}

/**
 * Returns whether the user can advance from a step.
 */
export function canAdvanceBathroomStep(step: number): boolean {
  return step === 1 || step === 2;
}
