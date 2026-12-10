/**
 * @file category icon for calculator v2 hub tiles.
 */

import Image from "next/image";
import type { ReactElement } from "react";

/** CSS fallback key when the raster icon is not shown. */
export type BranchIconFallbackVariant =
  "bathroom" | "interior" | "exterior" | "staircase";

/**
 * Renders a hub category icon via next/image or a CSS-only fallback span.
 *
 * @param props - Image source, fallback key, and optional raster size.
 */
export function BranchIcon(props: {
  src: string;
  fallbackVariant: BranchIconFallbackVariant;
  useFallback?: boolean;
  width?: number;
  height?: number;
}): ReactElement {
  if (props.useFallback === true) {
    return (
      <span
        className={`calculator-category__icon calculator-category__icon--${props.fallbackVariant}`}
        aria-hidden
      />
    );
  }
  const width = props.width ?? 48;
  const height = props.height ?? 48;
  return (
    <Image
      className="calculator-category__icon calculator-category__icon--asset"
      src={props.src}
      alt=""
      width={width}
      height={height}
    />
  );
}
