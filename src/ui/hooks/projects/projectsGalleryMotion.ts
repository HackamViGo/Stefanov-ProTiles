/**
 * @file shared motion timing for the projects gallery.
 */

/** L1 rail: CSS `flex-grow` transition (Motion does not drive strip width here). */
export const PROJECT_GALLERY_ACCORDION_DURATION_S = 1.2;

/** Ease-out: visible width change from the first frame (not a late rush). */
const PROJECT_GALLERY_EASE_OUT: [number, number, number, number] = [
  0.33, 1, 0.68, 1,
];

/** Layout tween for overlay shells and lightbox. */
export const PROJECT_GALLERY_TWEEN = {
  type: "tween" as const,
  duration: PROJECT_GALLERY_ACCORDION_DURATION_S,
  ease: PROJECT_GALLERY_EASE_OUT,
};
