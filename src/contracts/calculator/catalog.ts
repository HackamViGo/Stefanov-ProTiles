/**
 * @file catalog index and offer line copy helpers (SPEC §7–8).
 */

import { buildPriceLabel } from "../pricing/buildPriceLabel";
import type {
  CatalogItem,
  PricingCatalog,
  StairsPricingRules,
} from "../pricing/catalogSchema";
import type { PricingDisplayLabels } from "../pricing/displayLabelsSchema";
import { formatMinorEur } from "../pricing/formatMinorEur";
import type { BranchOption } from "./types";

/** Catalog rows keyed by `code` for branch option lookups. */
export type CatalogIndex = Readonly<Record<string, CatalogItem>>;

/**
 * Indexes public catalog rows by code (SPEC C8-4).
 *
 * @param catalog - Parsed tariff catalog.
 * @returns Map of catalog code to public row only.
 */
/**
 * Reads typed stair rules from the tariff catalog (SPEC C8-8).
 *
 * @param catalog - Parsed pricing catalog.
 * @returns Stair rules when present.
 */
export function stairsPricingRulesFromCatalog(
  catalog: PricingCatalog,
): StairsPricingRules | undefined {
  return catalog.pricingRules?.stairs;
}

/**
 * Builds public catalog rows keyed by code for calculator summary.
 *
 * @param catalog Parsed pricing catalog snapshot.
 * @returns Public items indexed by catalog code.
 */
export function buildCatalogIndex(catalog: PricingCatalog): CatalogIndex {
  const index: Record<string, CatalogItem> = {};
  for (const item of catalog.items) {
    if (item.visibility !== "public") {
      continue;
    }
    index[item.code] = item;
  }
  return index;
}

/**
 * Resolves the visible offer line title for an option (SPEC C8-4).
 *
 * @param option - Branch option from JSON.
 * @param index - Catalog rows by code.
 * @returns Catalog `titleBg` for coded options.
 * @throws {Error} When a coded option has no matching catalog row.
 */
export function resolveLineLabel(
  option: BranchOption,
  index: CatalogIndex,
): string {
  if (option.catalogCode !== undefined) {
    const item = index[option.catalogCode];
    if (item === undefined) {
      throw new Error(
        `missing catalog row for coded option: ${option.catalogCode}`,
      );
    }
    return item.titleBg;
  }
  if (option.titleBg === undefined) {
    return option.id;
  }
  return option.titleBg;
}

/**
 * Returns a priced catalog row or undefined for badge-only kinds.
 *
 * @param item - Catalog row from the tariff.
 * @returns Priced row, or undefined when the kind has no numeric price.
 */
export function pricedCatalogItem(
  item: CatalogItem,
): (CatalogItem & { amountMinor: number }) | undefined {
  if (
    item.laborPriceKind !== "priced" &&
    item.laborPriceKind !== "from_price"
  ) {
    return undefined;
  }
  return item;
}

function formatQuantityBg(quantity: number): string {
  return new Intl.NumberFormat("bg-BG", {
    useGrouping: false,
    maximumFractionDigits: 10,
  }).format(quantity);
}

/**
 * Builds the quantity breakdown note for one priced row (SPEC C8-2, C8-6).
 *
 * Fixed and `from_price` rows omit a note; the amount column shows „от X €“.
 * Non-fixed quantity rows show `unit price × qty = amount`.
 *
 * @param input - Catalog row, quantity and display labels.
 * @returns Quantity breakdown note, or undefined for fixed rows.
 */
export function buildQuantityNote(input: {
  item: CatalogItem;
  quantity: number;
  labels: PricingDisplayLabels;
  /** Rounded line total in cents from summary `materializeLine` (SPEC C7-1). */
  lineTotalMinor?: number;
}): string | undefined {
  const priced = pricedCatalogItem(input.item);
  if (priced === undefined) {
    return undefined;
  }
  if (priced.unit === "fixed" || priced.laborPriceKind === "from_price") {
    return undefined;
  }
  const unitLabel = input.labels.units[priced.unit];
  const unitPrice = buildPriceLabel(priced, input.labels);
  if (unitPrice.mode !== "amount") {
    return undefined;
  }
  if (input.lineTotalMinor === undefined) {
    return undefined;
  }
  const qtyText = formatQuantityBg(input.quantity);
  return `${unitPrice.text}${input.labels.catalog.quantityTimesSeparator}${qtyText} ${unitLabel}${input.labels.catalog.quantityEqualsSeparator}${formatMinorEur(input.lineTotalMinor)}`;
}

/**
 * Substitutes `{count}` in a branch template string.
 *
 * @param template - Copy with a `{count}` placeholder.
 * @param count - Numeric count to embed.
 * @returns Filled template.
 */
export function fillCountTemplate(template: string, count: number): string {
  return fillBranchPlaceholders(template, { count });
}

/**
 * Substitutes `{name}` placeholders in branch copy templates.
 *
 * @param template - Copy with `{key}` placeholders.
 * @param placeholders - Values keyed by placeholder name.
 * @returns Filled template.
 */
export function fillBranchPlaceholders(
  template: string,
  placeholders: Readonly<Record<string, string | number>>,
): string {
  let result = template;
  for (const [key, value] of Object.entries(placeholders)) {
    result = result.replaceAll(`{${key}}`, String(value));
  }
  return result;
}
