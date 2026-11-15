/**
 * @file reusable before/after slide (clip + range); parent supplies the box and images.
 */

"use client";

import type { ReactElement, ReactNode } from "react";
import { useBeforeAfterSlider } from "@/ui/hooks/shared/useBeforeAfterSlider";

/**
 * Renders the slide layers and range control inside a sized parent box.
 *
 * @param props - Before/after nodes (prefer server MediaImage) and slider label.
 */
export function BeforeAfterSlide(props: {
  before: ReactNode;
  after: ReactNode;
  sliderLabel: string;
}): ReactElement {
  const { position, onRangeChange, onTrackPointer } = useBeforeAfterSlider(65);

  return (
    <div
      className="before-after-slide"
      onPointerDown={onTrackPointer}
      onPointerMove={(event) => {
        if (event.buttons === 1) onTrackPointer(event);
      }}
    >
      <div className="before-after-slide__layer">{props.before}</div>
      <div
        className="before-after-slide__layer"
        style={{ clipPath: `inset(0 ${String(100 - position)}% 0 0)` }}
      >
        {props.after}
      </div>
      <div
        className="before-after-slide__handle"
        style={{ left: `${String(position)}%` }}
        aria-hidden="true"
      />
      <span className="sr-only">{props.sliderLabel}</span>
      <input
        className="before-after-slide__range"
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={onRangeChange}
        aria-label={props.sliderLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={position}
      />
    </div>
  );
}
