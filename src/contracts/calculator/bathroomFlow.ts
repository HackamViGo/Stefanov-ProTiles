/**
 * @file pure bathroom flow answer mapping (no catalog, no I/O).
 */

import type {
  BathroomCalculatorInput,
  BathroomFlowAnswers,
  QuotationFlagCode,
} from "./types";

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
 * Maps a floor-area band id to its representative square meters.
 *
 * @param bandId - Selected small, medium, or large band.
 * @returns Floor area in square meters for the band.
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
 *
 * @param answers - Current bathroom wizard selections.
 * @returns Input payload for the bathroom package estimator.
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
 *
 * @param current - Answers before the band change.
 * @param bandId - New floor band id.
 * @returns Updated answers with band and synced area.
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
 *
 * @param current - Answers before the package change.
 * @param tilePackageNote - New tile package id.
 * @returns Updated answers with the new package note.
 */
export function applyBathroomTilePackage(
  current: BathroomFlowAnswers,
  tilePackageNote: BathroomFlowAnswers["tilePackageNote"],
): BathroomFlowAnswers {
  return { ...current, tilePackageNote };
}

/**
 * Default answers for a new bathroom flow session.
 *
 * @returns Initial medium-band answers with standard tile package.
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
