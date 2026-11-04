/**
 * @file ARCHITECTURE.md — document titles and description from content/site-meta.json.
 */

import { readContentJson } from "../shared/readContentJson";
import type {
  SiteDocumentTitleKey,
  SiteMetaViewModel,
} from "../../contracts/siteMeta";

/**
 * Loads site-wide metadata copy.
 */
export function loadSiteMeta(): SiteMetaViewModel {
  const raw = readContentJson("content/site-meta.json");
  if (typeof raw !== "object" || raw === null) {
    throw new Error("site-meta.json must be a JSON object");
  }
  return raw as SiteMetaViewModel;
}

/**
 * Returns the document title for a known route key.
 */
export function loadDocumentTitle(key: SiteDocumentTitleKey): string {
  return loadSiteMeta().documentTitles[key];
}
