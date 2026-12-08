/**
 * @file placeholder for the routes rebuilt in SPEC section 12, steps 3 and 4.
 */

import type { Metadata } from "next";
import type { PageHeroViewModel } from "../../contracts/site/pageHero";
import { assertJsonRecord } from "../../contracts/shared/assertJsonRecord";
import { readContentJson } from "../shared/readContentJson";
import { readRequiredStrings } from "./assertContentStrings";
import { loadDocumentTitle } from "./loadSiteMeta";

/** Routes that show the placeholder until their build step replaces it. */
export type ComingSoonRoute = "price-list" | "calculator" | "contacts";

const COPY_PATH = "content/site/coming-soon.json";

/**
 * Builds the placeholder hero for one route.
 * {@link readContentJson} {@link loadDocumentTitle}
 *
 * @param route - Route that is not rebuilt yet.
 * @returns Hero with the route's document title and the placeholder lead.
 */
export function loadComingSoonPage(route: ComingSoonRoute): PageHeroViewModel {
  const record = assertJsonRecord(readContentJson(COPY_PATH), COPY_PATH);
  const copy = readRequiredStrings(record, COPY_PATH, [
    "eyebrow",
    "lead",
  ] as const);
  return {
    eyebrow: copy.eyebrow,
    title: loadDocumentTitle(route),
    lead: copy.lead,
  };
}

/**
 * Document metadata for a placeholder route; kept out of search indexes.
 *
 * @param route - Route that is not rebuilt yet.
 * @returns Title and noindex robots.
 */
export function buildComingSoonMetadata(route: ComingSoonRoute): Metadata {
  return {
    title: loadDocumentTitle(route),
    robots: { index: false, follow: true },
  };
}
