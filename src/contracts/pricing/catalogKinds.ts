/**
 * @file catalog labor price kinds (SPEC C8-5).
 */

/** Rows that show a badge instead of a number (SPEC C8-5). */
export const BADGE_LABOR_KINDS = [
  "included_in_package",
  "complimentary_labor",
  "inspection_required",
  "quotation_required",
] as const;

/** Catalog item unit ids. */
export const CATALOG_UNITS = [
  "m2",
  "linear_m",
  "item",
  "cm",
  "fixed",
  "percent",
] as const;
