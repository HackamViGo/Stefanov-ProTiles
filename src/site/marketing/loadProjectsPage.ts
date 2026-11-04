/**
 * @file UI-LOGIC-DATA.md — projects route view model.
 */

import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "./parsePagesData";

/**
 * Builds the projects page view model.
 * {@link readContentJson} {@link parsePagesData}
 *
 * @returns Page hero and empty-state copy.
 */
export function loadProjectsPage() {
  const pages = parsePagesData(readContentJson("content/pages.json"));
  return {
    hero: {
      eyebrow: pages.projects.eyebrow,
      title: pages.projects.title,
      lead: pages.projects.lead,
    },
    emptyMessage: pages.projects.emptyMessage,
  };
}
