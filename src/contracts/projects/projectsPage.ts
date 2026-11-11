/**
 * @file projects route view model shared by Logic and templates.
 */

import type { ProjectsGalleryViewModel } from "./projectsGallery";

/** Accessible labels for gallery overlays (from content JSON). */
export type ProjectsGalleryChromeViewModel = {
  /** Back control from masonry to accordion. */
  backLabel: string;
  /** Lightbox close control. */
  closeLightboxLabel: string;
  /** Previous frame control. */
  prevImageLabel: string;
  /** Next frame control. */
  nextImageLabel: string;
};

/** Props for the projects route template. */
export type ProjectsPageViewModel = {
  /** Copy when no projects are published. */
  emptyMessage: string;
  /** Gallery overlay chrome copy. */
  galleryChrome: ProjectsGalleryChromeViewModel;
  /** Three-layer gallery data. */
  gallery: ProjectsGalleryViewModel;
};
