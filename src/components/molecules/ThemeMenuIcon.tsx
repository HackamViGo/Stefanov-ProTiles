/**
 * @file DESIGN-SYSTEM.md — icons for the three theme choices.
 */

import type { ReactElement } from "react";
import type { ThemeChoice } from "../../hooks/useThemeChoice";

/**
 * Renders the icon for one theme choice.
 *
 * @param props - Theme mode to illustrate.
 * @returns The theme icon.
 */
export function ThemeMenuIcon(props: { mode: ThemeChoice }): ReactElement {
  if (props.mode === "light") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="5" fill="currentColor" />
        <g stroke="currentColor" strokeWidth="1.5">
          <line x1="12" y1="1" x2="12" y2="4" />
          <line x1="12" y1="20" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" />
          <line x1="17.66" y1="17.66" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="4" y2="12" />
          <line x1="20" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="6.34" y2="17.66" />
          <line x1="17.66" y1="6.34" x2="19.78" y2="4.22" />
        </g>
      </svg>
    );
  }
  if (props.mode === "dark") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M11.78 2.25a.75.75 0 0 1 .73.568 8.25 8.25 0 0 0 9.44 9.44.75.75 0 0 1 .568.73 10.5 10.5 0 1 1-10.738-10.738Z"
        />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="3"
        y="4"
        width="18"
        height="13"
        rx="2"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.5"
      />
      <line
        x1="8"
        y1="20"
        x2="16"
        y2="20"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}
