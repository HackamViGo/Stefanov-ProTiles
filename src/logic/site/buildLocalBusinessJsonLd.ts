/**
 * @file LocalBusiness JSON-LD for Home and Contacts (C15-7).
 */

import { readContentJson } from "../shared/readContentJson";
import { readPublicContactInfo } from "../shared/readPublicContact";
import { loadSiteMeta } from "./loadSiteMeta";
import { parseLocalBusiness } from "./parseLocalBusiness";

/**
 * Builds the LocalBusiness structured data. It has no street address, rating
 * or review (C15-7); `telephone` is present only when a phone is given.
 *
 * @param phone - Public contact phone, or undefined/empty when unset.
 * @returns A JSON-LD object ready for serialization.
 */
export function buildLocalBusinessJsonLd(
  phone: string | undefined,
): Record<string, unknown> {
  const meta = loadSiteMeta();
  const content = parseLocalBusiness(
    readContentJson("content/site/local-business.json"),
  );
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: meta.siteName,
    url: meta.siteUrl,
    areaServed: content.areaServed.map((name) => ({
      "@type": "City",
      name,
    })),
    openingHoursSpecification: content.openingHours.map((rule) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: rule.days,
      opens: rule.opens,
      closes: rule.closes,
    })),
  };
  const trimmed = phone?.trim();
  if (trimmed) {
    data["telephone"] = trimmed;
  }
  return data;
}

/**
 * Builds the LocalBusiness JSON-LD with the phone from the environment.
 *
 * @returns A JSON-LD object ready for serialization.
 */
export function loadLocalBusinessJsonLd(): Record<string, unknown> {
  return buildLocalBusinessJsonLd(readPublicContactInfo().phone ?? undefined);
}
