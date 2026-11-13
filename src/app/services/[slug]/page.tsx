/**
 * @file service detail routes (`/services/bathroom`, …).
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetailPageTemplate } from "@/ui/components/templates/services/ServiceDetailPageTemplate";
import {
  listServiceDetailStaticParams,
  loadServiceDetailPage,
} from "@/logic/services/loadServiceDetailPage";
import { isServiceDetailSlug } from "@/logic/services/serviceDetailSlugs";

/** Reject unknown slugs at the framework layer instead of on-demand render. */
export const dynamicParams = false;

type ServiceDetailPageProps = {
  params: Promise<{ slug: string }>;
};

/**
 * Pre-renders each service detail slug.
 *
 * @returns Static params for `SERVICE_DETAIL_SLUGS`.
 */
export function generateStaticParams(): { slug: string }[] {
  return listServiceDetailStaticParams();
}

/**
 * Sets the document title from service chrome copy.
 *
 * @param props - Route params promise.
 * @returns Metadata with the service title (site template adds branding).
 */
export async function generateMetadata(
  props: ServiceDetailPageProps,
): Promise<Metadata> {
  const { slug } = await props.params;
  if (!isServiceDetailSlug(slug)) {
    return {};
  }
  const { chrome } = loadServiceDetailPage(slug);
  return { title: chrome.title };
}

/**
 * Renders one service detail page.
 *
 * @param props - Dynamic route params.
 */
export default async function ServiceDetailPage(
  props: ServiceDetailPageProps,
): Promise<ReactElement> {
  const { slug } = await props.params;
  if (!isServiceDetailSlug(slug)) {
    notFound();
  }
  return <ServiceDetailPageTemplate {...loadServiceDetailPage(slug)} />;
}
