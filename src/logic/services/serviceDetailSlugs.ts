/**
 * @file published service detail routes.
 */

import type { ServiceDetailSlug } from "../../contracts/services/serviceDetailPage";

/** Slugs with `content/services/<slug>.json`. */
export const SERVICE_DETAIL_SLUGS: readonly ServiceDetailSlug[] = [
  "bathroom",
  "interior",
  "exterior",
  "stairs",
] as const;

/**
 * Type guard for published service detail slugs.
 *
 * @param slug - URL segment from the App Router.
 * @returns True when `slug` has a matching `content/services/<slug>.json`.
 */
export function isServiceDetailSlug(slug: string): slug is ServiceDetailSlug {
  return (SERVICE_DETAIL_SLUGS as readonly string[]).includes(slug);
}
