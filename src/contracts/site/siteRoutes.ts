/** @file owns every public Bulgarian URL path and the segment-to-id maps (C15-1, C15-2). */

import type { ServiceDetailSlug } from "../services/serviceDetailPage";

/** Public top-level paths, in Latin transliteration of Bulgarian. */
export const SITE_PATHS = {
  home: "/",
  services: "/uslugi",
  calculator: "/kalkulator",
  projects: "/proekti",
  aboutUs: "/za-nas",
  priceList: "/ceni",
  contacts: "/kontakti",
  privacyPolicy: "/poveritelnost",
} as const;

/** URL segment under `/uslugi` for each internal service slug. */
export const SERVICE_URL_SEGMENTS: Record<ServiceDetailSlug, string> = {
  bathroom: "banya",
  interior: "vatreshni",
  exterior: "vanshni",
  stairs: "stalbishta",
};

/** URL segment under `/kalkulator` for each internal calculator category id. */
export const CALCULATOR_URL_SEGMENTS: Record<string, string> = {
  bathroom: "banya",
  interior: "vatreshni",
  exterior: "vanshni",
  staircase: "stalbishta",
};

function idFromSegment<K extends string>(
  map: Record<K, string>,
  segment: string,
): K | undefined {
  // WHY: Object.entries widens keys to string; the map's keys are K by construction.
  const entries = Object.entries(map) as [K, string][];
  return entries.find(([, value]) => value === segment)?.[0];
}

/**
 * Public path of a service detail page, e.g. `/uslugi/banya`.
 *
 * @param slug - Internal service slug.
 * @returns The public path.
 */
export function servicePath(slug: ServiceDetailSlug): string {
  return `${SITE_PATHS.services}/${SERVICE_URL_SEGMENTS[slug]}`;
}

/**
 * Public path of the calculator hub, or of one category when `id` is given.
 *
 * @param id - Internal calculator category id; omit for the hub.
 * @returns The public path.
 * @throws {Error} When `id` has no registered URL segment.
 */
export function calculatorPath(id?: string): string {
  if (id === undefined) {
    return SITE_PATHS.calculator;
  }
  const segment = CALCULATOR_URL_SEGMENTS[id];
  if (segment === undefined) {
    throw new Error(`calculatorPath: no URL segment for id "${id}"`);
  }
  return `${SITE_PATHS.calculator}/${segment}`;
}

/**
 * Internal service slug for a URL segment.
 *
 * @param segment - URL segment under `/uslugi`.
 * @returns The slug, or `undefined` for an internal id or unknown word.
 */
export function serviceSlugFromSegment(
  segment: string,
): ServiceDetailSlug | undefined {
  return idFromSegment(SERVICE_URL_SEGMENTS, segment);
}

/**
 * Internal calculator id for a URL segment.
 *
 * @param segment - URL segment under `/kalkulator`.
 * @returns The id, or `undefined` for an internal id or unknown word.
 */
export function calculatorIdFromSegment(segment: string): string | undefined {
  return idFromSegment(CALCULATOR_URL_SEGMENTS, segment);
}
