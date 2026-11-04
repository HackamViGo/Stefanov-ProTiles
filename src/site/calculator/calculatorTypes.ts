/**
 * @file UI-LOGIC-DATA.md — calculator estimate and bathroom flow types.
 */

import type { PricingCatalog } from "../pricing/pricingTypes";

export type MoneyMinor = { currency: "EUR"; amountMinor: number };

export type EstimateQuantityUnit = "m2" | "linear_m" | "item" | "fixed";

export type EstimateLineQuantity = {
  value: number;
  unit: EstimateQuantityUnit;
};

export type EstimateLinePricing =
  | { kind: "priced"; total: MoneyMinor }
  | { kind: "from_price"; total: MoneyMinor }
  | { kind: "quotation_required" }
  | { kind: "complimentary_labor" }
  | { kind: "included_in_package" }
  | { kind: "inspection_required" };

export type EstimateLineItem = {
  code: string;
  quantity: EstimateLineQuantity;
  labelBg: string;
  laborPricing: EstimateLinePricing;
};

export type BathroomPackageCode = "B01" | "B06" | "B07";

export type QuotationFlagCode = "B03" | "B04" | "B05" | "F02" | "T06" | "T07" | "R05";

export type BathroomCalculatorInput = {
  mode: "bathroom_package";
  floorAreaM2: number;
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
  quotationFlags?: QuotationFlagCode[];
  demolitionSkipUnknown?: true;
};

export type PricingEstimate = {
  lineItems: EstimateLineItem[];
  summary: {
    tariffVersion: string;
    calculatorMode: "bathroom_package";
    laborSubtotalMinor: number;
    requiresQuotation: boolean;
    packageCode: BathroomPackageCode;
    disclaimerBg: string;
  };
};

export type BathroomFloorBandId = "small" | "medium" | "large";

export type BathroomTilePackageId =
  | "standard"
  | "large_format"
  | "xxl"
  | "epoxy_grout";

export type BathroomFlowAnswers = {
  floorBandId: BathroomFloorBandId;
  floorAreaM2: number;
  tilePackageNote: BathroomTilePackageId;
  quotationFlags: QuotationFlagCode[];
};

export type FlowChoiceOption = {
  id: string;
  titleBg: string;
  descriptionBg?: string;
};

export type CalculatorCatalogSnapshot = Pick<
  PricingCatalog,
  "tariffVersion" | "items"
>;
