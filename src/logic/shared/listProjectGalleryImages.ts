/**
 * @file discovers AVIF frames under public/media/projects/<slug>/.
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import imageSize from "image-size";
import type { ManifestGalleryImage } from "../projects/parseProjectsManifest";

const AVIF_PATTERN = /\.avif$/i;
const GALLERY_SLUG_PATTERN = /^[a-z][a-z0-9-]*$/;

/**
 * @param slug - Manifest slug segment.
 * @throws {Error} When the slug is not a safe directory name.
 */
function assertGallerySlug(slug: string): void {
  if (!GALLERY_SLUG_PATTERN.test(slug)) {
    throw new Error(`Invalid project gallery slug: ${slug}`);
  }
}

type DimensionFallback = { width: number; height: number };

const FALLBACK_DIMENSIONS: DimensionFallback = { width: 1600, height: 1200 };

function probeDimensions(filePath: string): DimensionFallback {
  try {
    const buffer = readFileSync(filePath);
    const dims = imageSize(buffer);
    if (dims.width > 0 && dims.height > 0) {
      return { width: dims.width, height: dims.height };
    }
  } catch {
    /* use fallback */
  }
  return FALLBACK_DIMENSIONS;
}

/**
 * Lists sorted `.avif` files for one project slug.
 *
 * @param slug - Manifest slug segment.
 * @param publicRoot - Repo `public/` directory or test fixture root.
 * @returns Sorted AVIF frames with probed dimensions.
 */
export function listProjectGalleryImages(
  slug: string,
  publicRoot: string = join(process.cwd(), "public"),
): ManifestGalleryImage[] {
  assertGallerySlug(slug);
  const folder = join(publicRoot, "media", "projects", slug);
  if (!existsSync(folder)) {
    return [];
  }
  const names = readdirSync(folder)
    .filter((name) => AVIF_PATTERN.test(name))
    .sort((left, right) => left.localeCompare(right, "en"));
  return names.map((name) => {
    const id = name.replace(AVIF_PATTERN, "");
    const src = `/media/projects/${slug}/${name}`;
    const dims = probeDimensions(join(folder, name));
    return {
      id,
      src,
      alt: id,
      width: dims.width,
      height: dims.height,
    };
  });
}
