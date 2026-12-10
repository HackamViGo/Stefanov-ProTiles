/**
 * @file zod schema for content/price-list/pricing-page.json (P4-1).
 */

import { z } from "zod";

const priceListPageCopySchema = z
  .object({
    siliconeNote: z.string().min(1),
    sectionLabels: z.record(z.string().min(1), z.string().min(1)),
    tableHeaders: z
      .object({
        description: z.string().min(1),
        labor: z.string().min(1),
      })
      .strict(),
  })
  .strict();

/** Parsed price list page copy (section titles and table headers). */
export type PriceListPageCopy = z.infer<typeof priceListPageCopySchema>;

/**
 * Validates pricing-page.json.
 *
 * @param raw - Parsed pricing-page.json.
 * @returns Validated page copy.
 */
export function parsePriceListPageCopy(raw: unknown): PriceListPageCopy {
  return priceListPageCopySchema.parse(raw);
}
