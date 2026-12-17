/** @file GET /robots.txt (C15-6). */

import { buildRobotsTxt } from "../../logic/site/buildCrawlerFiles";

// WHY: a route handler, not the `robots.ts` metadata file, because
// `app-no-logic` lets only page/layout/route files call logic.

/**
 * Serves robots.txt.
 *
 * @returns Plain-text response.
 */
export function GET(): Response {
  return new Response(buildRobotsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
