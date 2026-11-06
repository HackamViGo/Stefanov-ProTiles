/**
 * @file bathroom package estimate from catalog and input.
 */

import type { BathroomEstimateCopy } from "../../contracts/calculator/bathroomFlowCopy";
import type {
  BathroomCalculatorInput,
  CalculatorCatalogSnapshot,
  PricingEstimate,
} from "./calculatorTypes";
import { getCatalogItemOrThrow } from "./getCatalogItem";
import {
  complimentaryLine,
  contextEstimateLine,
  lineSubtotalMinor,
  pricedFromCatalog,
  pricedLine,
  quotationLine,
} from "./estimateLineItems";
import { selectBathroomPackageCode } from "./selectBathroomPackage";

const SILICONE_CODE = "F03";

type ExtraSpec = {
  code: string;
  key: keyof NonNullable<BathroomCalculatorInput["extras"]>;
  unit: "item" | "linear_m" | "m2";
};

const BATHROOM_EXTRA_SPECS: ExtraSpec[] = [
  { code: "P12", key: "P12", unit: "item" },
  { code: "D01", key: "D01_linearM", unit: "linear_m" },
  { code: "D07", key: "D07", unit: "item" },
  { code: "D09", key: "D09_linearM", unit: "linear_m" },
  { code: "P13", key: "P13_m2", unit: "m2" },
  { code: "R01", key: "R01_m2", unit: "m2" },
  { code: "R02", key: "R02_m2", unit: "m2" },
  { code: "R03", key: "R03_m2", unit: "m2" },
];

function addExtraLines(
  catalog: CalculatorCatalogSnapshot,
  input: BathroomCalculatorInput,
  lines: PricingEstimate["lineItems"],
): void {
  const extras = input.extras ?? {};
  for (const spec of BATHROOM_EXTRA_SPECS) {
    const value = extras[spec.key];
    if (!value) continue;
    lines.push(
      pricedFromCatalog(getCatalogItemOrThrow(catalog, spec.code), {
        value,
        unit: spec.unit,
      }),
    );
  }
}

function addQuotationFlagLines(
  catalog: CalculatorCatalogSnapshot,
  input: BathroomCalculatorInput,
  lines: PricingEstimate["lineItems"],
): void {
  for (const code of input.quotationFlags ?? []) {
    lines.push(
      quotationLine(getCatalogItemOrThrow(catalog, code), {
        value: 1,
        unit: "fixed",
      }),
    );
  }
}

function appendDemolitionSkipLine(
  skipUnknown: boolean | undefined,
  labelBg: string,
  lines: PricingEstimate["lineItems"],
): void {
  if (!skipUnknown) return;
  lines.push(contextEstimateLine("DEMO-SKIP-Q", labelBg, "quotation_required"));
}

/**
 * Computes a bathroom package estimate using the shared pricing catalog.
 *
 * @param catalog - Tariff snapshot with catalog rows for line pricing.
 * @param input - Bathroom calculator answers and optional extras.
 * @param estimateCopy - Display labels for context-only estimate rows.
 * @returns Priced line items and summary flags for the bathroom package.
 */
export function calculateBathroomEstimate(
  catalog: CalculatorCatalogSnapshot,
  input: BathroomCalculatorInput,
  estimateCopy: BathroomEstimateCopy,
): PricingEstimate {
  const packageCode = selectBathroomPackageCode(input.floorAreaM2);
  const packageItem = getCatalogItemOrThrow(catalog, packageCode);
  const lines: PricingEstimate["lineItems"] = [];

  const packageQuantity = { value: input.floorAreaM2, unit: "m2" as const };
  if (packageCode === "B07") {
    lines.push(quotationLine(packageItem, packageQuantity));
  } else {
    const baseMinor = packageItem.amountMinor ?? 0;
    lines.push(pricedLine(packageItem, packageQuantity, baseMinor));
  }

  lines.push(complimentaryLine(getCatalogItemOrThrow(catalog, SILICONE_CODE)));

  addExtraLines(catalog, input, lines);
  appendDemolitionSkipLine(
    input.demolitionSkipUnknown,
    estimateCopy.demolitionSkipLabelBg,
    lines,
  );
  addQuotationFlagLines(catalog, input, lines);

  const hasQuotationRow =
    packageCode === "B07" ||
    (input.quotationFlags?.length ?? 0) > 0 ||
    lines.some((line) => line.laborPricing.kind === "quotation_required");

  const laborSubtotalMinor = lines.reduce(
    (sum, line) => sum + lineSubtotalMinor(line),
    0,
  );

  return {
    lineItems: lines,
    summary: {
      tariffVersion: catalog.tariffVersion,
      calculatorMode: "bathroom_package",
      laborSubtotalMinor,
      requiresQuotation: hasQuotationRow,
      packageCode,
      disclaimerBg: estimateCopy.disclaimerBg,
    },
  };
}
