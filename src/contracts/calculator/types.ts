/**
 * @file calculator types shared by Logic, UI, and server actions.
 */

/** Money amount in minor EUR units. */
export type MoneyMinor = {
  /** ISO currency code. */
  currency: "EUR";
  /** Amount in minor units. */
  amountMinor: number;
};

/** Unit for a quantity on an estimate line. */
export type EstimateQuantityUnit = "m2" | "linear_m" | "item" | "fixed";

/** Numeric quantity with a billing unit. */
export type EstimateLineQuantity = {
  /** Quantity value. */
  value: number;
  /** Unit for the quantity. */
  unit: EstimateQuantityUnit;
};

/** How labor is priced on one estimate line. */
export type EstimateLinePricing =
  | { kind: "priced"; total: MoneyMinor }
  | { kind: "from_price"; total: MoneyMinor }
  | { kind: "quotation_required" }
  | { kind: "complimentary_labor" }
  | { kind: "included_in_package" }
  | { kind: "inspection_required" };

/** One rendered line on a bathroom estimate. */
export type EstimateLineItem = {
  /** Catalog code for the line. */
  code: string;
  /** Quantity and unit. */
  quantity: EstimateLineQuantity;
  /** Bulgarian label for the line. */
  labelBg: string;
  /** Labor pricing presentation. */
  laborPricing: EstimateLinePricing;
};

/** Bathroom package tier code from the tariff. */
export type BathroomPackageCode = "B01" | "B06" | "B07";

/** Flag code that forces quotation or special handling. */
export type QuotationFlagCode =
  | "B03"
  | "B04"
  | "B05"
  | "F02"
  | "T06"
  | "T07"
  | "R05";

/** Input for the bathroom package calculator mode. */
export type BathroomCalculatorInput = {
  /** Fixed calculator mode for bathroom packages. */
  mode: "bathroom_package";
  /** Floor area in square meters. */
  floorAreaM2: number;
  /** Optional extra quantities keyed by catalog field. */
  extras?: {
    P12?: number;
    D01_linearM?: number;
    D07?: number;
    D09_linearM?: number;
    P13_m2?: number;
    R01_m2?: number;
    R02_m2?: number;
    R03_m2?: number;
  };
  /** Quotation flags derived from answers. */
  quotationFlags?: QuotationFlagCode[];
  /** When demolition scope is unknown. */
  demolitionSkipUnknown?: true;
};

/** Full pricing estimate returned by the bathroom calculator. */
export type PricingEstimate = {
  /** Line items included in the estimate. */
  lineItems: EstimateLineItem[];
  /** Roll-up metadata and subtotal. */
  summary: {
    tariffVersion: string;
    calculatorMode: "bathroom_package";
    laborSubtotalMinor: number;
    requiresQuotation: boolean;
    packageCode: BathroomPackageCode;
    disclaimerBg: string;
  };
};

/** Floor area band id in the bathroom wizard. */
export type BathroomFloorBandId = "small" | "medium" | "large";

/** Tile package option id in the bathroom wizard. */
export type BathroomTilePackageId =
  | "standard"
  | "large_format"
  | "xxl"
  | "epoxy_grout";

/** User selections across bathroom wizard steps. */
export type BathroomFlowAnswers = {
  /** Selected floor band. */
  floorBandId: BathroomFloorBandId;
  /** Synced floor area in square meters. */
  floorAreaM2: number;
  /** Selected tile package. */
  tilePackageNote: BathroomTilePackageId;
  /** Manual quotation flags from the flow. */
  quotationFlags: QuotationFlagCode[];
};

/** One selectable choice in a calculator step. */
export type FlowChoiceOption = {
  /** Stable choice id. */
  id: string;
  /** Bulgarian title for the choice. */
  titleBg: string;
  /** Optional supporting copy. */
  descriptionBg?: string;
};

/** One catalog row in the calculator snapshot. */
export type CalculatorCatalogItem = {
  /** Stable catalog code. */
  code: string;
  /** Bulgarian service title. */
  titleBg: string;
  /** Billing unit for the row. */
  unit: "m2" | "linear_m" | "item" | "fixed" | "percent";
  /** How labor price should be presented. */
  laborPriceKind:
    | "priced"
    | "from_price"
    | "quotation_required"
    | "complimentary_labor"
    | "included_in_package";
  /** Visibility flag from Data. */
  visibility: string;
  /** Section id grouping the row. */
  section: string;
  /** Price in minor currency units when priced. */
  amountMinor?: number;
  /** Fixed Bulgarian price label from Data when present. */
  laborPriceCatalogBg?: string;
};

/** Catalog snapshot passed into calculator UI and actions. */
export type CalculatorCatalogSnapshot = {
  /** Tariff version string from Data. */
  tariffVersion: string;
  /** All catalog rows. */
  items: CalculatorCatalogItem[];
};

/** Estimate table rows for the bathroom summary step. */
export type BathroomEstimateDisplay = {
  /** Rendered lines with formatted price labels. */
  lines: { code: string; labelBg: string; priceLabel: string }[];
  /** Label for the labor subtotal row. */
  subtotalLabel: string;
  /** Whether any line requires a custom quotation. */
  requiresQuotation: boolean;
  /** Disclaimer copy from estimate content. */
  disclaimerBg: string;
};
