/**
 * @file projects route view model.
 */

import type { ProjectsPageViewModel } from "../../contracts/projects/projectsPage";
import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../shared/parsePagesData";
import { buildProjectsGalleryViewModel } from "./buildProjectsGalleryViewModel";
import { parseProjectsManifest } from "./parseProjectsManifest";

/**
 * Builds the projects page view model.
 * {@link readContentJson} {@link parsePagesData} {@link parseProjectsManifest}
 *
 * @param initialOpenSlug - Optional collection slug from `/projects/[slug]`.
 * @returns Empty copy and gallery data (`page-hero` eyebrow/title/lead not rendered).
 */
export function loadProjectsPage(
  initialOpenSlug?: string | null,
): ProjectsPageViewModel {
  const pages = parsePagesData(readContentJson("content/site/page-hero.json"));
  const manifest = parseProjectsManifest(
    readContentJson("content/projects/manifest.json"),
  );
  return {
    emptyMessage: pages.projects.emptyMessage,
    galleryChrome: manifest.chrome,
    gallery: buildProjectsGalleryViewModel(manifest, initialOpenSlug),
  };
}
