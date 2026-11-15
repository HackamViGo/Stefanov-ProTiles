/**
 * @file position state for a before/after image slider (0 = before, 100 = after).
 */

"use client";

import {
  useCallback,
  useState,
  type ChangeEvent,
  type PointerEvent,
} from "react";

/** Controllers returned by {@link useBeforeAfterSlider}. */
export type BeforeAfterSliderApi = {
  /** Reveal amount for the after image, 0–100. */
  position: number;
  /** Sets position from a range input. */
  onRangeChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Sets position from pointer X within the track element. */
  onTrackPointer: (event: PointerEvent<HTMLElement>) => void;
};

/**
 * Owns before/after slider position (left = before, right = after).
 *
 * @param initial - Starting position 0–100 (default 65).
 * @returns Position and pointer/range handlers for the slide UI.
 */
export function useBeforeAfterSlider(initial = 65): BeforeAfterSliderApi {
  const [position, setPosition] = useState(() => clampPercent(initial));

  const onRangeChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setPosition(clampPercent(Number(event.target.value)));
  }, []);

  const onTrackPointer = useCallback((event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (event.clientX - rect.left) / rect.width;
    setPosition(clampPercent(ratio * 100));
  }, []);

  return { position, onRangeChange, onTrackPointer };
}

function clampPercent(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, value));
}
