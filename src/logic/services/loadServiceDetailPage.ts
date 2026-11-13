/**
 * @file service detail route view model.
 */

import type { ServiceDetailPageViewModel } from "../../contracts/services/serviceDetailPage";
import { readContentJson } from "../shared/readContentJson";
import {
  isServiceDetailSlug,
  SERVICE_DETAIL_SLUGS,
} from "./serviceDetailSlugs";
import { parseServiceDetailData } from "./parseServiceDetailData";

/**
 * Builds the view model for `/services/<slug>`.
 *
 * @param slug - Route segment.
 * @returns Parsed detail content.
 * @throws {Error} When slug is unknown or JSON is invalid.
 */
export function loadServiceDetailPage(
  slug: string,
): ServiceDetailPageViewModel {
  if (!isServiceDetailSlug(slug)) {
    throw new Error(`unknown service detail slug: ${slug}`);
  }
  const raw = readContentJson(`content/services/${slug}.json`);
  return parseServiceDetailData(raw, slug);
}

/**
 * Lists static path segments for service detail routes.
 *
 * @returns One `{ slug }` entry per detail JSON file.
 */
export function listServiceDetailStaticParams(): { slug: string }[] {
  return (SERVICE_DETAIL_SLUGS as readonly string[]).map((slug) => ({ slug }));
}
