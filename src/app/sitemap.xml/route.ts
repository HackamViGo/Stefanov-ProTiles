/** @file GET /sitemap.xml (C15-5). */

import { buildSitemapXml } from "../../logic/site/buildCrawlerFiles";

// WHY: a route handler, not the `sitemap.ts` metadata file, because
// `app-no-logic` lets only page/layout/route files call logic.

/**
 * Serves the sitemap.
 *
 * @returns XML response.
 */
export function GET(): Response {
  return new Response(buildSitemapXml(), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
