/**
 * @file projects route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ProjectsPageTemplate } from "@/ui/components/templates/projects/ProjectsPageTemplate";
import { SITE_PATHS } from "@/contracts/site/siteRoutes";
import { buildRouteMetadata } from "@/logic/site/buildRouteMetadata";
import { loadProjectsPage } from "@/logic/projects/loadProjectsPage";

/** Supplies the document title for the projects page in site chrome. */
export function generateMetadata(): Metadata {
  return buildRouteMetadata("projects", SITE_PATHS.projects);
}

/**
 * Renders the projects page.
 */
export default function ProjectsPage(): ReactElement {
  return <ProjectsPageTemplate {...loadProjectsPage()} />;
}
