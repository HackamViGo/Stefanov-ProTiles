/**
 * @file inline SVG icons for the projects gallery.
 */

import type { ReactElement } from "react";

/** Supported gallery control glyphs. */
export type ProjectGalleryIconKind = "back" | "close" | "prev" | "next";

/**
 * Renders one gallery icon.
 *
 * @param props - Which glyph to draw.
 */
export function ProjectGalleryIcon(props: {
  kind: ProjectGalleryIconKind;
}): ReactElement {
  if (props.kind === "back") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M10.8 5.2 4 12l6.8 6.8 1.5-1.5L7.9 12l4.4-5.3-1.5-1.5Z"
        />
      </svg>
    );
  }
  if (props.kind === "close") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M6.4 6.4 12 12l5.6-5.6 1.4 1.4L13.4 13.4l5.6 5.6-1.4 1.4L12 14.8l-5.6 5.6-1.4-1.4 5.6-5.6-5.6-5.6 1.4-1.4Z"
        />
      </svg>
    );
  }
  if (props.kind === "prev") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M14.5 5.5 8 12l6.5 6.5 1.4-1.4L10.8 12l5.1-5.1-1.4-1.4Z"
        />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M9.5 5.5 16 12l-6.5 6.5-1.4-1.4L13.2 12 8.1 6.9l1.4-1.4Z"
      />
    </svg>
  );
}
