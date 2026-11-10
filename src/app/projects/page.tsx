/**
 * @file projects route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ProjectsPageTemplate } from "@/ui/components/templates/projects/ProjectsPageTemplate";
import { loadDocumentTitle } from "@/logic/site/loadSiteMeta";
import { loadProjectsPage } from "@/logic/projects/loadProjectsPage";

/** Supplies the document title for the projects page in site chrome. */
export function generateMetadata(): Metadata {
  return { title: loadDocumentTitle("projects") };
}

/**
 * Renders the projects page.
 */
export default function ProjectsPage(): ReactElement {
  return <ProjectsPageTemplate {...loadProjectsPage()} />;
}
