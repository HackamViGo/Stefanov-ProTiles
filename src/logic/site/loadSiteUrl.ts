/**
 * @file site origin from content/site/site-meta.json (C15-9).
 */

import { loadSiteMeta } from "./loadSiteMeta";

/**
 * Returns the public site origin, without a path or trailing slash.
 *
 * @returns Origin such as `https://protiles.bg`, read from content.
 */
export function loadSiteUrl(): string {
  return loadSiteMeta().siteUrl;
}
