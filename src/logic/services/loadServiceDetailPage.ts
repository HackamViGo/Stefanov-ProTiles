/**
 * @file service detail route view model.
 */

import type { ServiceDetailReveal } from "../../contracts/services/serviceDetailBands";
import type { ServiceDetailPageViewModel } from "../../contracts/services/serviceDetailPage";
import { readContentJson } from "../shared/readContentJson";
import {
  isServiceDetailSlug,
  SERVICE_DETAIL_SLUGS,
} from "./serviceDetailSlugs";
import { loadServiceActions } from "./loadServiceActions";
import { parseServiceDetailData } from "./parseServiceDetailData";
import { parseServiceDetailReveal } from "./parseServiceDetailReveal";

/** Reads `content/services/<ref>.json` as a scroll-reveal manifest. */
function resolveRevealRef(ref: string): ServiceDetailReveal {
  const path = `services/${ref}.json`;
  return parseServiceDetailReveal(readContentJson(`content/${path}`), path);
}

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
  const { devNote, ...data } = parseServiceDetailData(
    raw,
    slug,
    resolveRevealRef,
  );
  return {
    ...data,
    // The note is for the owner while building; no other mode may carry it.
    ...(devNote !== undefined && process.env.NODE_ENV === "development"
      ? { devNote }
      : {}),
    actions: loadServiceActions(),
  };
}

/**
 * Lists static path segments for service detail routes.
 *
 * @returns One `{ slug }` entry per detail JSON file.
 */
export function listServiceDetailStaticParams(): { slug: string }[] {
  return (SERVICE_DETAIL_SLUGS as readonly string[]).map((slug) => ({ slug }));
}

function loadServiceDetailDocumentTitle(slug: string): string | undefined {
  if (!isServiceDetailSlug(slug)) {
    return undefined;
  }
  return loadServiceDetailPage(slug).chrome.title;
}

/**
 * Builds route metadata for a service detail slug.
 *
 * @param slug - Route segment.
 * @returns Metadata object with title or empty when unknown.
 */
function loadServiceDetailMetadata(
  slug: string,
): { title: string } | Record<string, never> {
  const title = loadServiceDetailDocumentTitle(slug);
  return title === undefined ? {} : { title };
}

type ServiceDetailRouteParams = { params: Promise<{ slug: string }> };

/**
 * Builds metadata for a service detail route.
 *
 * @param props - Dynamic route params promise.
 * @returns Title metadata or empty when the slug is unknown.
 */
export async function loadServiceDetailMetadataFromRoute(
  props: ServiceDetailRouteParams,
): Promise<{ title: string } | Record<string, never>> {
  return loadServiceDetailMetadata((await props.params).slug);
}
