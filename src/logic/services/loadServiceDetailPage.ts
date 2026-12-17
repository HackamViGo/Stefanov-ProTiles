/**
 * @file service detail route view model.
 */

import type { ServiceDetailReveal } from "../../contracts/services/serviceDetailBands";
import type { ServiceDetailPageViewModel } from "../../contracts/services/serviceDetailPage";
import {
  SERVICE_URL_SEGMENTS,
  serviceSlugFromSegment,
} from "../../contracts/site/siteRoutes";
import type { Metadata } from "next";
import { buildServiceDetailMetadata } from "../site/buildRouteMetadata";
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
 * Builds the view model for `/uslugi/<slug>`.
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
 * Lists static URL segments for service detail routes.
 *
 * @returns One `{ slug }` entry per detail JSON file, holding its URL segment.
 */
export function listServiceDetailStaticParams(): { slug: string }[] {
  return SERVICE_DETAIL_SLUGS.map((slug) => ({
    slug: SERVICE_URL_SEGMENTS[slug],
  }));
}

type ServiceDetailRouteParams = { params: Promise<{ slug: string }> };

/**
 * Builds metadata for a service detail route.
 *
 * @param props - Dynamic route params promise.
 * @returns Route metadata, or empty when the URL segment is unknown.
 */
export async function loadServiceDetailMetadataFromRoute(
  props: ServiceDetailRouteParams,
): Promise<Metadata> {
  const { slug: segment } = await props.params;
  const slug = serviceSlugFromSegment(segment);
  return slug === undefined ? {} : buildServiceDetailMetadata(slug);
}
