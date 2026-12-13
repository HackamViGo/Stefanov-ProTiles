/**
 * @file tracks and moves the home project cover track (C14-10).
 */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  coverIndexFromScroll,
  wrapCoverIndex,
} from "@/contracts/home/projectCovers";

/**
 * Follows the scroll position of the cover track and moves it by one cover.
 * Smooth scrolling comes from CSS.
 *
 * @param count - Number of covers.
 * @returns The track ref, the current index, and the two arrow actions.
 */
export function useProjectCovers(count: number): {
  trackRef: RefObject<HTMLDivElement | null>;
  current: number;
  showPrevious: () => void;
  showNext: () => void;
} {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [current, setCurrent] = useState(0);
  // Cover an arrow asked for while the smooth scroll is still on its way;
  // a second fast click steps on from there instead of repeating a step.
  const targetRef = useRef<number | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (track === null) return undefined;
    const onScroll = (): void => {
      const index = coverIndexFromScroll(
        track.scrollLeft,
        track.clientWidth,
        count,
      );
      setCurrent(index);
      if (targetRef.current === index) targetRef.current = null;
    };
    const onScrollEnd = (): void => {
      targetRef.current = null;
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scrollend", onScrollEnd);
    return () => {
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", onScrollEnd);
    };
  }, [count]);

  const goTo = useCallback(
    (index: number): void => {
      const track = trackRef.current;
      if (track === null) return;
      const target = wrapCoverIndex(index, count);
      targetRef.current = target;
      track.scrollTo({ left: target * track.clientWidth });
    },
    [count],
  );

  const showPrevious = useCallback((): void => {
    goTo((targetRef.current ?? current) - 1);
  }, [goTo, current]);
  const showNext = useCallback((): void => {
    goTo((targetRef.current ?? current) + 1);
  }, [goTo, current]);

  return { trackRef, current, showPrevious, showNext };
}
