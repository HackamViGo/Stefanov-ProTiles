/**
 * @file shared motion timing for the projects gallery.
 */

const PROJECT_GALLERY_EASE: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

/** Layout tween for accordion and overlay shells. */
export const PROJECT_GALLERY_TWEEN = {
  type: "tween" as const,
  duration: 0.9,
  ease: PROJECT_GALLERY_EASE,
};
