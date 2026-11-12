/**
 * @file pricing catalog types aligned with content/list-of-prices.json.
 */

import type { StairsPricingRules } from "../../contracts/calculator/catalog";

type CatalogUnit = "m2" | "linear_m" | "item" | "fixed" | "percent";

/** Labor price presentation kinds from list-of-prices.json. */
export type LaborPriceKind =
  | "priced"
  | "from_price"
  | "quotation_required"
  | "inspection_required"
  | "complimentary_labor"
  | "included_in_package";

/**
 * One row from content/list-of-prices.json after shape validation.
 */
export type CatalogItem = {
  /** Stable catalog code. */
  code: string;
  /** Bulgarian service title. */
  titleBg: string;
  /** Billing unit for the row. */
  unit: CatalogUnit;
  /** How labor price should be presented. */
  laborPriceKind: LaborPriceKind;
  /** Visibility flag from Data. */
  visibility: string;
  /** Section id grouping the row. */
  section: PricingSectionId;
  /** Price in minor currency units when priced. */
  amountMinor?: number;
  /** Fixed Bulgarian price label from Data when present. */
  laborPriceCatalogBg?: string;
};

/**
 * Parsed pricing catalog from Data.
 */
export type PricingCatalog = {
  /** Tariff version string from Data. */
  tariffVersion: string;
  /** All catalog rows. */
  items: CatalogItem[];
  /** Optional pricing rules block from Data. */
  pricingRules?: {
    /** Stair surcharge rules when present. */
    stairs: StairsPricingRules;
  };
};

/** Section order for the public price-list page. */
export const PRICING_SECTION_ORDER = [
  "bathroom",
  "tile",
  "preparation",
  "waterproofing",
  "detail",
  "grout",
  "exterior",
  "demolition",
] as const;

/**
 * Section id drawn from {@link PRICING_SECTION_ORDER}.
 */
export type PricingSectionId = (typeof PRICING_SECTION_ORDER)[number];

/**
 * One rendered section on the price-list page.
 */
export type PublicCatalogSection = {
  /** Section id. */
  id: PricingSectionId;
  /** Section heading in Bulgarian. */
  labelBg: string;
  /** Public rows with formatted price labels. */
  items: { code: string; titleBg: string; priceLabel: string }[];
};
