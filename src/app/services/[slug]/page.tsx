/** @file service detail routes (`/services/bathroom`, …). */
import type { ReactElement } from "react";
import { notFound } from "next/navigation";
import { ServiceDetailPageTemplate } from "@/ui/components/templates/services/ServiceDetailPageTemplate";
import {
  listServiceDetailStaticParams,
  loadServiceDetailMetadataFromRoute,
  loadServiceDetailPage,
} from "@/logic/services/loadServiceDetailPage";
import { isServiceDetailSlug } from "@/logic/services/serviceDetailSlugs";
export const dynamicParams = false;
export const generateStaticParams = listServiceDetailStaticParams;
export const generateMetadata = loadServiceDetailMetadataFromRoute;
/**
 * Renders one service detail page.
 *
 * @param props - Dynamic route params.
 */
export default async function ServiceDetailPage(props: {
  params: Promise<{ slug: string }>;
}): Promise<ReactElement> {
  const { slug } = await props.params;
  if (!isServiceDetailSlug(slug)) notFound();
  return <ServiceDetailPageTemplate {...loadServiceDetailPage(slug)} />;
}
