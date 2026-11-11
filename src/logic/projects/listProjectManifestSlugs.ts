/**
 * @file manifest slug list for static project routes.
 */

import { readContentJson } from "../shared/readContentJson";
import { parseProjectsManifest } from "./parseProjectsManifest";

/**
 * Returns registered project slugs from manifest.json.
 *
 * @returns Slug strings for static route generation.
 */
export function listProjectManifestSlugs(): string[] {
  const manifest = parseProjectsManifest(
    readContentJson("content/projects/manifest.json"),
  );
  return manifest.projects.map((entry) => entry.slug);
}
