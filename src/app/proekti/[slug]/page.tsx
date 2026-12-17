/** @file deep-linked projects gallery route (`/proekti/<slug>`). */

import type { ReactElement } from "react";
import { notFound } from "next/navigation";
import { ProjectsPageTemplate } from "@/ui/components/templates/projects/ProjectsPageTemplate";
import type { Metadata } from "next";
import { SITE_PATHS } from "@/contracts/site/siteRoutes";
import { buildRouteMetadata } from "@/logic/site/buildRouteMetadata";
import { loadProjectsPageForSlug } from "@/logic/projects/loadProjectsPage";
import { listPublishedProjectGalleryStaticParams } from "@/logic/projects/projectsManifestSlugs";

export const dynamicParams = false;
type ProjectSlugPageProps = { params: Promise<{ slug: string }> };
export const generateStaticParams = listPublishedProjectGalleryStaticParams;
/** Deep links show the same gallery, so they share the gallery's canonical URL. */
export function generateMetadata(): Metadata {
  return buildRouteMetadata("projects", SITE_PATHS.projects);
}
/**
 * Renders the projects workspace with one collection pre-opened.
 *
 * @param props - Dynamic route params.
 */
export default async function ProjectSlugPage(
  props: ProjectSlugPageProps,
): Promise<ReactElement> {
  const viewModel = loadProjectsPageForSlug((await props.params).slug);
  if (viewModel === undefined) notFound();
  return <ProjectsPageTemplate {...viewModel} />;
}
