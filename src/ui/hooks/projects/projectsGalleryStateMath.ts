/**
 * @file pure accordion, lightbox, and path helpers for the projects gallery.
 */

import { SITE_PATHS } from "@/contracts/site/siteRoutes";

/** Accordion click outcome: preview strip and optional L2 selection. */
export type AccordionTransitionResult = {
  /** Strip id shown in preview, or null. */
  previewId: string | null;
  /** Collection id opened in L2, or null. */
  selectedId: string | null;
};

/** Which overlay should handle Escape (lightbox, collection, or none). */
export type EscapeTargetAction = "close-lightbox" | "close-collection" | "none";

/**
 * Next accordion state after strip interaction.
 *
 * @param params - Strip id, touch vs pointer, current preview id.
 * @returns Next preview and selection ids.
 */
export function computeNextAccordionClickState(params: {
  id: string;
  isTouchDevice: boolean;
  currentPreviewId: string | null;
}): AccordionTransitionResult {
  const { id, isTouchDevice, currentPreviewId } = params;

  if (!isTouchDevice) {
    return { previewId: id, selectedId: id };
  }

  if (currentPreviewId !== id) {
    return { previewId: id, selectedId: null };
  }

  return { previewId: id, selectedId: id };
}

/**
 * Next cyclic lightbox index.
 *
 * @param currentIndex - Active frame index.
 * @param total - Frame count.
 * @returns Wrapped next index.
 */
export function getNextLightboxIndex(
  currentIndex: number,
  total: number,
): number {
  if (total <= 0) return 0;
  return (currentIndex + 1) % total;
}

/**
 * Previous cyclic lightbox index.
 *
 * @param currentIndex - Active frame index.
 * @param total - Frame count.
 * @returns Wrapped previous index.
 */
export function getPrevLightboxIndex(
  currentIndex: number,
  total: number,
): number {
  if (total <= 0) return 0;
  return (currentIndex - 1 + total) % total;
}

/**
 * Resolve Escape target: lightbox, collection overlay, or none.
 *
 * @param params - Whether lightbox or collection is open.
 * @returns Escape target layer.
 */
export function resolveEscapeAction(params: {
  lightboxActive: boolean;
  collectionOpen: boolean;
}): EscapeTargetAction {
  if (params.lightboxActive) return "close-lightbox";
  if (params.collectionOpen) return "close-collection";
  return "none";
}

/**
 * Canonical projects hub or detail path for history sync.
 *
 * @param slug - Project slug or null for hub.
 * @returns `/proekti` or `/proekti/<slug>`.
 */
export function buildProjectGalleryPath(slug: string | null): string {
  if (!slug) return SITE_PATHS.projects;
  return `${SITE_PATHS.projects}/${encodeURIComponent(slug)}`;
}

/**
 * Parse slug from `/proekti/<slug>` pathname.
 *
 * @param pathname - Browser pathname.
 * @returns Decoded slug or null when not a project detail path.
 */
export function parseProjectSlugFromPathname(pathname: string): string | null {
  const prefix = `${SITE_PATHS.projects}/`;
  if (!pathname.startsWith(prefix)) return null;
  const slugSegment = pathname.slice(prefix.length).replace(/\/$/, "");
  if (!slugSegment || slugSegment.includes("/")) return null;
  try {
    return decodeURIComponent(slugSegment);
  } catch {
    return slugSegment;
  }
}
