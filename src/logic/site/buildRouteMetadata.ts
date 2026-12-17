/**
 * @file per-route metadata (title, description, canonical, Open Graph, Twitter).
 */

import type { Metadata } from "next";
import type { ServiceDetailSlug } from "../../contracts/services/serviceDetailPage";
import type { SiteDocumentTitleKey } from "../../contracts/site/siteMeta";
import { servicePath } from "../../contracts/site/siteRoutes";
import { loadSiteMeta } from "./loadSiteMeta";

function composeMetadata(
  title: string,
  description: string,
  path: string,
  absoluteTitle = false,
): Metadata {
  const { siteName } = loadSiteMeta();
  return {
    // WHY: a layout title template skips the page of its own segment, so Home
    // gets its full title spelled out with `absolute`.
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName,
      locale: "bg_BG",
      type: "website",
    },
    twitter: { card: "summary", title, description },
  };
}

/**
 * Metadata for a route whose copy lives under `documentTitles` and
 * `documentDescriptions` in site-meta.json.
 *
 * @param key - Route key.
 * @param path - Public path, used as the canonical URL.
 * @returns Title, description, canonical, Open Graph and Twitter fields.
 */
export function buildRouteMetadata(
  key: SiteDocumentTitleKey,
  path: string,
): Metadata {
  const meta = loadSiteMeta();
  const isHome = key === "home";
  const title = isHome
    ? `${meta.siteName}${meta.titleSeparator}${meta.documentTitles[key]}`
    : meta.documentTitles[key];
  return composeMetadata(title, meta.documentDescriptions[key], path, isHome);
}

/**
 * Metadata for one service detail page.
 *
 * @param slug - Internal service slug.
 * @returns Route metadata with the service's own title and description.
 * @throws {Error} When site-meta has no entry for the slug.
 */
export function buildServiceDetailMetadata(slug: ServiceDetailSlug): Metadata {
  const detail = loadSiteMeta().serviceDetails[slug];
  if (detail === undefined) {
    throw new Error(`site-meta serviceDetails has no entry for "${slug}"`);
  }
  return composeMetadata(detail.title, detail.description, servicePath(slug));
}

/**
 * Metadata for calculator pages: same fields, kept out of the index (C15-6).
 *
 * @param path - Public path of the calculator page.
 * @returns Route metadata with `robots` set to noindex, follow.
 */
export function buildCalculatorMetadata(path: string): Metadata {
  return {
    ...buildRouteMetadata("calculator", path),
    robots: { index: false, follow: true },
  };
}
