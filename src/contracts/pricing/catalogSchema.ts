/**
 * @file zod schema for content/site/list-of-prices.json (SPEC C8-12).
 */

import { z } from "zod";
import { BADGE_LABOR_KINDS, CATALOG_UNITS } from "./catalogKinds";

const catalogItemBase = z.strictObject({
  code: z.string().min(1),
  titleBg: z.string().min(1),
  unit: z.enum(CATALOG_UNITS),
  visibility: z.enum(["public", "internal"]),
  section: z.string().min(1),
  laborPriceCatalogBg: z.string().min(1).optional(),
});

const pricedRow = catalogItemBase.extend({
  laborPriceKind: z.literal("priced"),
  amountMinor: z.number().int().positive(),
});

const fromPriceRow = catalogItemBase.extend({
  laborPriceKind: z.literal("from_price"),
  amountMinor: z.number().int().positive(),
});

const badgeRow = catalogItemBase.extend({
  laborPriceKind: z.enum(BADGE_LABOR_KINDS),
  amountMinor: z.never().optional(),
});

export const catalogItemSchema = z.discriminatedUnion("laborPriceKind", [
  pricedRow,
  fromPriceRow,
  badgeRow,
]);

const stairsShapeSurchargeSchema = z
  .object({
    straight: z.number().nonnegative(),
    curved: z.number().nonnegative(),
    spiral: z.number().nonnegative(),
  })
  .strict();

const stairsPricingRulesSchema = z
  .object({
    minimumBillableMetersPerTread: z.number().positive(),
    shapeSurchargePercent: stairsShapeSurchargeSchema,
  })
  .strict();

const pricingCatalogSchema = z
  .object({
    tariffVersion: z.string().min(1),
    vatStatus: z.string().min(1),
    effectiveFrom: z.string().min(1),
    items: z.array(catalogItemSchema),
    pricingRules: z
      .object({
        stairs: stairsPricingRulesSchema.optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

/** One validated row from `list-of-prices.json`. */
export type CatalogItem = z.infer<typeof catalogItemSchema>;

/** Parsed tariff catalog document. */
export type PricingCatalog = z.infer<typeof pricingCatalogSchema>;

/** Stair tread billing rules from `pricingRules.stairs` (SPEC C8-8). */
export type StairsPricingRules = z.infer<typeof stairsPricingRulesSchema>;

/** Badge-only `laborPriceKind` values (SPEC C8-5). */
export type BadgeLaborKind = Extract<
  CatalogItem["laborPriceKind"],
  (typeof BADGE_LABOR_KINDS)[number]
>;

/**
 * Parses catalog JSON; priced rows without amountMinor fail (C8-12).
 *
 * @param raw - Parsed list-of-prices.json.
 * @returns Validated catalog.
 */
export function parsePricingCatalog(raw: unknown): PricingCatalog {
  return pricingCatalogSchema.parse(raw);
}
