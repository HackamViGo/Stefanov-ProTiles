/**
 * @file deep-linked projects gallery route (`/projects/<slug>`).
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectsPageTemplate } from "@/ui/components/templates/projects/ProjectsPageTemplate";
import { loadDocumentTitle } from "@/logic/site/loadSiteMeta";
import { loadProjectsPage } from "@/logic/projects/loadProjectsPage";
import {
  listProjectManifestSlugs,
  listPublishedProjectGallerySlugs,
} from "@/logic/projects/projectsManifestSlugs";

/** Reject unknown slugs at the framework layer instead of on-demand render. */
export const dynamicParams = false;

type ProjectSlugPageProps = {
  params: Promise<{ slug: string }>;
};

/**
 * Pre-renders one page per manifest slug.
 *
 * @returns Static params for each manifest slug.
 */
export function generateStaticParams(): { slug: string }[] {
  return listPublishedProjectGallerySlugs().map((slug) => ({ slug }));
}

/** Document title for a project detail URL. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("projects") };
}

/**
 * Renders the projects workspace with one collection pre-opened.
 *
 * @param props - Dynamic route params.
 * @returns Projects page template tree.
 */
export default async function ProjectSlugPage(
  props: ProjectSlugPageProps,
): Promise<ReactElement> {
  const { slug } = await props.params;
  const allowed = listProjectManifestSlugs();
  if (!allowed.includes(slug)) {
    notFound();
  }
  const viewModel = loadProjectsPage(slug);
  const known = viewModel.gallery.collections.some(
    (entry) => entry.slug === slug,
  );
  if (!known) {
    notFound();
  }
  return <ProjectsPageTemplate {...viewModel} />;
}
