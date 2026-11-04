/**
 * @file UI-LOGIC-DATA.md — projects route.
 */

import type { ReactElement } from "react";
import type { Metadata } from "next";
import { ProjectsPageTemplate } from "../../components/templates/ProjectsPageTemplate";
import { loadProjectsPage } from "../../site/marketing/loadProjectsPage";

export const metadata: Metadata = {
  title: "Проекти",
};

/**
 * Renders the projects page.
 * {@link loadProjectsPage}
 *
 * @returns The filled projects template.
 */
export default function ProjectsPage(): ReactElement {
  return <ProjectsPageTemplate {...loadProjectsPage()} />;
}
