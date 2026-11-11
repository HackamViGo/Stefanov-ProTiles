/**
 * @file maps manifest rows to gallery view models.
 */

import type {
  ProjectGalleryCollection,
  ProjectGalleryImage,
  ProjectsGalleryViewModel,
} from "../../contracts/projects/projectsGallery";
import type {
  ManifestGalleryImage,
  ManifestProjectEntry,
  ProjectsManifest,
} from "./parseProjectsManifest";
import { listProjectGalleryImages } from "../shared/listProjectGalleryImages";

function toViewImage(image: ManifestGalleryImage): ProjectGalleryImage {
  const vm: ProjectGalleryImage = {
    id: image.id,
    src: image.src,
    alt: image.alt,
    width: image.width,
    height: image.height,
  };
  if (image.caption !== undefined) {
    vm.caption = image.caption;
  }
  return vm;
}

function isCoverAsset(src: string): boolean {
  return src.endsWith("/cover.avif");
}

function masonryFrames(
  discovered: ManifestGalleryImage[],
): ManifestGalleryImage[] {
  const frames = discovered.filter((image) => !isCoverAsset(image.src));
  return frames.length > 0 ? frames : discovered;
}

function buildPreviewPair(
  frames: ProjectGalleryImage[],
): [ProjectGalleryImage, ProjectGalleryImage] {
  const first = frames[0];
  if (first === undefined) {
    throw new Error("buildProjectsGalleryViewModel: images must be non-empty");
  }
  const second = frames[1] ?? first;
  return [first, second];
}

function applyAlts(
  entry: ManifestProjectEntry,
  images: ManifestGalleryImage[],
): ProjectGalleryImage[] {
  return images.map((image) => {
    const vm = toViewImage(image);
    const isCover = image.id === "cover" || image.src.endsWith("/cover.avif");
    vm.alt = isCover ? entry.coverAlt : `${entry.title} — ${image.id}`;
    return vm;
  });
}

function pickCoverImage(
  entry: ManifestProjectEntry,
  images: ManifestGalleryImage[],
): ManifestGalleryImage {
  const cover = images.find(
    (image) => image.id === "cover" || image.src.endsWith("/cover.avif"),
  );
  if (cover) {
    return { ...cover, alt: entry.coverAlt };
  }
  const first = images[0];
  if (!first) {
    throw new Error("pickCoverImage: expected non-empty images");
  }
  return { ...first, alt: entry.coverAlt };
}

function buildCollection(
  entry: ManifestProjectEntry,
): ProjectGalleryCollection | null {
  const discovered = listProjectGalleryImages(entry.slug);
  if (discovered.length === 0) {
    return null;
  }
  const coverSource = pickCoverImage(entry, discovered);
  const frameSources = masonryFrames(discovered);
  const images = applyAlts(entry, frameSources);
  const coverImage = toViewImage(coverSource);
  return {
    id: entry.id,
    slug: entry.slug,
    title: entry.title,
    subtitle: entry.subtitle,
    coverImage,
    previewImages: buildPreviewPair(images),
    images,
  };
}

/**
 * Builds the gallery view model from a parsed manifest.
 *
 * @param manifest - Validated manifest document.
 * @param initialOpenSlug - Slug pre-selected from the route.
 * @returns Gallery view model for the workspace.
 */
export function buildProjectsGalleryViewModel(
  manifest: ProjectsManifest,
  initialOpenSlug?: string | null,
): ProjectsGalleryViewModel {
  return {
    collections: manifest.projects
      .map(buildCollection)
      .filter((entry): entry is ProjectGalleryCollection => entry !== null),
    initialOpenSlug: initialOpenSlug ?? null,
  };
}
