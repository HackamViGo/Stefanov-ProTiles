/** @file deep-linked projects gallery route (`/projects/<slug>`). */

import type { ReactElement } from "react";
import { notFound } from "next/navigation";
import { ProjectsPageTemplate } from "@/ui/components/templates/projects/ProjectsPageTemplate";
import { buildProjectSlugDocumentMetadata } from "@/logic/site/loadSiteMeta";
import { loadProjectsPageForSlug } from "@/logic/projects/loadProjectsPage";
import { listPublishedProjectGalleryStaticParams } from "@/logic/projects/projectsManifestSlugs";

export const dynamicParams = false;
type ProjectSlugPageProps = { params: Promise<{ slug: string }> };
export const generateStaticParams = listPublishedProjectGalleryStaticParams;
export const generateMetadata = buildProjectSlugDocumentMetadata;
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
