/**
 * @file decorative category icon placeholder (Q7).
 */

import type { ReactElement } from "react";

/**
 * Placeholder category icon until owner supplies SVG assets.
 *
 * @param props - Category name.
 */
export function CategoryIcon(props: {
  name: "bathroom" | "interior" | "exterior" | "staircase";
}): ReactElement {
  return (
    <span
      className={`calculator-category__icon calculator-category__icon--${props.name}`}
      aria-hidden
    />
  );
}
