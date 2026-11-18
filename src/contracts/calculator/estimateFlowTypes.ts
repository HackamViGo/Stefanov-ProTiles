/**
 * @file shared calculator estimate types (no I/O).
 */

import type { CalculatorBadge } from "./viewModels";

/** Billing units in list-of-prices.json. */
type CatalogUnit = "m2" | "linear_m" | "item" | "fixed" | "percent";

/** Labor price kinds in the catalog. */
export type CatalogLaborPriceKind =
  | "priced"
  | "from_price"
  | "quotation_required"
  | "inspection_required"
  | "complimentary_labor"
  | "included_in_package";

/** One catalog row used by estimateFlow. */
export type CalculatorCatalogItem = {
  /** Catalog code. */
  code: string;
  /** Bulgarian title. */
  titleBg: string;
  /** Billing unit. */
  unit: CatalogUnit;
  /** Price presentation kind. */
  laborPriceKind: CatalogLaborPriceKind;
  /** Amount in minor units when priced. */
  amountMinor?: number;
  /** Fixed label from Data when present. */
  laborPriceCatalogBg?: string;
};

/** Display labels subset for formatting offer lines. */
export type CalculatorDisplayLabels = {
  /** Unit suffix labels (catalog units plus calculator-only cm). */
  units: Record<CatalogUnit | "cm", string>;
  /**
   * Badge text for option cards (Bulgarian).
   * Data uses `offerBadges` in pricing-display-labels.json; map via `buildCalculatorDisplayLabels`.
   */
  badges: Record<CalculatorBadge, string>;
  /** Catalog formatting strings. */
  catalog: {
    prefixFrom: string;
    suffixLabor: string;
    fromOffer: string;
    quotationRequired: string;
    inspectionRequired: string;
    complimentaryLabor: string;
    includedInPackage: string;
    missingPrice: string;
    perUnitSeparator: string;
    quantityTimesSeparator: string;
  };
};

/** One computed offer line. */
export type EstimateLine = {
  /** Line id (option or escape). */
  id: string;
  /** Primary label. */
  labelBg: string;
  /** Quantity note. */
  noteBg?: string;
  /** Minor units when the line counts toward the total. */
  amountMinor?: number;
  /** Formatted price label. */
  priceLabelBg?: string;
  /** Status badge. */
  badge?: CalculatorBadge;
  /** Offer section group. */
  group: "included" | "after";
  /** Step index for ordering. */
  stepIndex: number;
};

/** Pure estimate result. */
export type Estimate = {
  /** Offer lines in step order. */
  lines: EstimateLine[];
  /** Sum of counting lines in minor units. */
  totalMinor: number;
  /** Formatted total with from-prefix when counting lines exist. */
  totalLabelBg?: string;
  /** After-visit line count. */
  afterVisitCount: number;
};

/** Partial line before group and price are resolved. */
export type LineDraftInput = {
  /** Line id. */
  id: string;
  /** Primary label. */
  labelBg: string;
  /** Quantity note. */
  noteBg?: string;
};
