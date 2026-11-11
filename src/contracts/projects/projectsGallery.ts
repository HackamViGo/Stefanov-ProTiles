/**
 * @file projects gallery view models (UI + logic).
 */

/** One gallery frame with intrinsic dimensions for next/image. */
export type ProjectGalleryImage = {
  /** Stable frame id. */
  id: string;
  /** Public path under /media. */
  src: string;
  /** Accessible alt (from content). */
  alt: string;
  /** Pixel width. */
  width: number;
  /** Pixel height. */
  height: number;
  /** Optional caption in lightbox. */
  caption?: string;
};

/** One project collection in the accordion and masonry. */
export type ProjectGalleryCollection = {
  /** Stable id (matches manifest). */
  id: string;
  /** URL slug segment. */
  slug: string;
  /** Display title. */
  title: string;
  /** Secondary line under title. */
  subtitle: string;
  /** Hero plate for strip and morph. */
  coverImage: ProjectGalleryImage;
  /** Two plates for depth hint on preview. */
  previewImages: [ProjectGalleryImage, ProjectGalleryImage];
  /** Masonry tiles (includes cover if needed). */
  images: ProjectGalleryImage[];
};

/** Gallery data for the projects workspace. */
export type ProjectsGalleryViewModel = {
  /** Registered collections. */
  collections: ProjectGalleryCollection[];
  /** Slug to open on first paint (from route). */
  initialOpenSlug?: string | null;
};
