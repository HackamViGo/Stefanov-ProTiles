/**
 * @file projects route view model.
 */

import type { ProjectsPageViewModel } from "../../contracts/projects/projectsPage";
import { readContentJson } from "../shared/readContentJson";
import { parsePagesData } from "../shared/parsePagesData";
import { buildProjectsGalleryViewModel } from "./buildProjectsGalleryViewModel";
import { parseProjectsManifest } from "./parseProjectsManifest";
import { listProjectManifestSlugs } from "./projectsManifestSlugs";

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

/**
 * Loads the projects view model for `/projects/<slug>` when the slug is valid.
 *
 * @param slug - Deep-linked collection slug.
 * @returns View model when the slug is published and known, otherwise undefined.
 */
export function loadProjectsPageForSlug(
  slug: string,
): ProjectsPageViewModel | undefined {
  if (!listProjectManifestSlugs().includes(slug)) {
    return undefined;
  }
  const viewModel = loadProjectsPage(slug);
  const known = viewModel.gallery.collections.some(
    (entry) => entry.slug === slug,
  );
  return known ? viewModel : undefined;
}
