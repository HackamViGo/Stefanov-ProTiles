/**
 * @file text bodies of sitemap.xml and robots.txt (C15-5, C15-6).
 */

import { SITE_PATHS, servicePath } from "../../contracts/site/siteRoutes";
import { listPublishedProjectGallerySlugs } from "../projects/projectsManifestSlugs";
import { SERVICE_DETAIL_SLUGS } from "../services/serviceDetailSlugs";
import { loadSiteUrl } from "./loadSiteUrl";

/**
 * Absolute URLs of every published, indexable route. The calculator is left
 * out because its pages are `noindex`.
 *
 * @returns Ordered list of absolute URLs.
 */
export function listSitemapUrls(): string[] {
  const siteUrl = loadSiteUrl();
  const paths = [
    SITE_PATHS.home,
    SITE_PATHS.services,
    ...SERVICE_DETAIL_SLUGS.map(servicePath),
    SITE_PATHS.projects,
    ...listPublishedProjectGallerySlugs().map(
      (slug) => `${SITE_PATHS.projects}/${slug}`,
    ),
    SITE_PATHS.aboutUs,
    SITE_PATHS.contacts,
    SITE_PATHS.priceList,
    SITE_PATHS.privacyPolicy,
  ];
  return paths.map((path) => `${siteUrl}${path}`);
}

/**
 * Builds the sitemap document (C15-5): `<loc>` only, no priority,
 * changefreq or lastmod.
 *
 * @returns XML text of `sitemap.xml`.
 */
export function buildSitemapXml(): string {
  const entries = listSitemapUrls()
    .map((url) => `<url><loc>${url}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

/**
 * Builds robots.txt (C15-6): allow everything and name the sitemap.
 *
 * @returns Text of `robots.txt`.
 */
export function buildRobotsTxt(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${loadSiteUrl()}/sitemap.xml\n`;
}
