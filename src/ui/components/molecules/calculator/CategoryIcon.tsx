/**
 * @file category icon from public/media/icons or CSS placeholder (Q7).
 */
"use client";

import { useState, type ReactElement } from "react";

/**
 * Renders a category SVG when present; otherwise the themed placeholder.
 *
 * @param props - Category name.
 */
export function CategoryIcon(props: {
  name: "bathroom" | "interior" | "exterior" | "staircase";
}): ReactElement {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        className={`calculator-category__icon calculator-category__icon--${props.name}`}
        aria-hidden
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- optional owner SVG; placeholder on error
    <img
      className="calculator-category__icon calculator-category__icon--asset"
      src={`/media/icons/${props.name}.svg`}
      alt=""
      aria-hidden
      width={48}
      height={48}
      onError={() => {
        setFailed(true);
      }}
    />
  );
}
