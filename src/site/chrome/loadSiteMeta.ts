/**
 * @file ARCHITECTURE.md — document titles and description from content/site-meta.json.
 */

import { parseSiteMeta } from "./parseSiteMeta";
import { readContentJson } from "../shared/readContentJson";
import type {
  SiteDocumentTitleKey,
  SiteMetaViewModel,
} from "../../contracts/siteMeta";

/**
 * Loads site-wide metadata copy.
 */
export function loadSiteMeta(): SiteMetaViewModel {
  return parseSiteMeta(readContentJson("content/site-meta.json"));
}

/**
 * Returns the document title for a known route key.
 */
export function loadDocumentTitle(key: SiteDocumentTitleKey): string {
  return loadSiteMeta().documentTitles[key];
}
