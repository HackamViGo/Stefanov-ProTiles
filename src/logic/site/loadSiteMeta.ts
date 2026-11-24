/**
 * @file document titles and description from content/site/site-meta.json.
 */

import { parseSiteMeta } from "./parseSiteMeta";
import { readContentJson } from "../shared/readContentJson";
import type { Metadata } from "next";
import type {
  SiteDocumentTitleKey,
  SiteMetaViewModel,
} from "../../contracts/site/siteMeta";

/**
 * Loads site-wide metadata copy.
 *
 * @returns Parsed site name, SEO description, and document titles.
 */
export function loadSiteMeta(): SiteMetaViewModel {
  return parseSiteMeta(readContentJson("content/site/site-meta.json"));
}

/**
 * Returns the document title for a known route key.
 *
 * @param key - Route key from content/site/site-meta.json documentTitles.
 * @returns Title string for the route.
 */
export function loadDocumentTitle(key: SiteDocumentTitleKey): string {
  return loadSiteMeta().documentTitles[key];
}

/**
 * Document title metadata for `/projects/<slug>` routes.
 *
 * @returns Projects document title for site chrome.
 */
export function buildProjectSlugDocumentMetadata(): Metadata {
  return { title: loadDocumentTitle("projects") };
}

/**
 * Builds the root layout metadata export for `src/app/layout.tsx`.
 *
 * @returns Default title template and site description.
 */
export function buildRootLayoutMetadata(): Metadata {
  const meta = loadSiteMeta();
  return {
    title: {
      default: meta.siteName,
      template: `%s${meta.titleSeparator}${meta.siteName}`,
    },
    description: meta.description,
  };
}
