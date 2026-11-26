/**
 * @file project manifest slug helpers for static routes and validation.
 */

import { readContentJson } from "../shared/readContentJson";
import { listProjectGalleryImages } from "../shared/listProjectGalleryImages";
import { parseProjectsManifest } from "./parseProjectsManifest";

function loadManifestSlugs(): string[] {
  const manifest = parseProjectsManifest(
    readContentJson("content/projects/manifest.json"),
  );
  return manifest.projects.map((entry) => entry.slug);
}

/**
 * Returns registered project slugs from manifest.json.
 *
 * @returns Slug strings for static route generation.
 */
export function listProjectManifestSlugs(): string[] {
  return loadManifestSlugs();
}

/**
 * Slugs with at least one discovered `.avif` frame (used for static routes).
 *
 * @returns Published gallery slug list.
 */
export function listPublishedProjectGallerySlugs(): string[] {
  return loadManifestSlugs().filter(
    (slug) => listProjectGalleryImages(slug).length > 0,
  );
}

/**
 * Static path segments for published project gallery detail routes.
 *
 * @returns One `{ slug }` entry per published gallery.
 */
export function listPublishedProjectGalleryStaticParams(): {
  slug: string;
}[] {
  return listPublishedProjectGallerySlugs().map((slug) => ({ slug }));
}
