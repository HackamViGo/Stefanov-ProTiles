/**
 * @file manifest slugs that have on-disk AVIF under `public/media/projects/`.
 */

import { readContentJson } from "../shared/readContentJson";
import { listProjectGalleryImages } from "../shared/listProjectGalleryImages";
import { parseProjectsManifest } from "./parseProjectsManifest";

/**
 * Slugs with at least one discovered `.avif` frame (used for static routes).
 *
 * @returns Published gallery slug list.
 */
export function listPublishedProjectGallerySlugs(): string[] {
  const manifest = parseProjectsManifest(
    readContentJson("content/projects/manifest.json"),
  );
  return manifest.projects
    .map((entry) => entry.slug)
    .filter((slug) => listProjectGalleryImages(slug).length > 0);
}
