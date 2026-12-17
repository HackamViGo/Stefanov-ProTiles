/** @file service detail routes (`/uslugi/banya`, …). */
import type { ReactElement } from "react";
import { notFound } from "next/navigation";
import { ServiceDetailPageTemplate } from "@/ui/components/templates/services/ServiceDetailPageTemplate";
import {
  listServiceDetailStaticParams,
  loadServiceDetailMetadataFromRoute,
  loadServiceDetailPage,
} from "@/logic/services/loadServiceDetailPage";
import { serviceSlugFromSegment } from "@/contracts/site/siteRoutes";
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
  const { slug: segment } = await props.params;
  const slug = serviceSlugFromSegment(segment);
  if (slug === undefined) notFound();
  return <ServiceDetailPageTemplate {...loadServiceDetailPage(slug)} />;
}
