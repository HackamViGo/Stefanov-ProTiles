/**
 * @file projects route view model.
 */

import type { ProjectsPageViewModel } from "../../contracts/projects/projectsPage";
import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../shared/parsePagesData";

/**
 * Builds the projects page view model.
 * {@link readContentJson} {@link parsePagesData}
 *
 * @returns Page hero and empty-state copy.
 */
export function loadProjectsPage(): ProjectsPageViewModel {
  const pages = parsePagesData(readContentJson("content/site/page-hero.json"));
  return {
    hero: {
      eyebrow: pages.projects.eyebrow,
      title: pages.projects.title,
      lead: pages.projects.lead,
    },
    emptyMessage: pages.projects.emptyMessage,
  };
}
