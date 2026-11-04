/**
 * @file UI-LOGIC-DATA.md — pricing catalog types aligned with content/pricing-catalog.json.
 */

type CatalogUnit = "m2" | "linear_m" | "item" | "fixed" | "percent";

type LaborPriceKind =
  | "priced"
  | "from_price"
  | "quotation_required"
  | "complimentary_labor"
  | "included_in_package";

/**
 * One row from content/pricing-catalog.json after shape validation.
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
  section: string;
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

/** Bulgarian headings keyed by section id. */
export const PRICING_SECTION_LABELS_BG: Record<PricingSectionId, string> = {
  bathroom: "Пакети за баня",
  tile: "Полагане на плочки",
  preparation: "Подготовка и изравняване",
  waterproofing: "Хидроизолация",
  detail: "Детайли и обработки",
  grout: "Фугиране и силикон",
  exterior: "Външни площи",
  demolition: "Демонтаж и къртене",
};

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
