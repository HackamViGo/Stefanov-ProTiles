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

  useEffect(() => {
    const track = trackRef.current;
    if (track === null) return undefined;
    const onScroll = (): void => {
      setCurrent(
        coverIndexFromScroll(track.scrollLeft, track.clientWidth, count),
      );
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
    };
  }, [count]);

  const goTo = useCallback(
    (index: number): void => {
      const track = trackRef.current;
      if (track === null) return;
      track.scrollTo({
        left: wrapCoverIndex(index, count) * track.clientWidth,
      });
    },
    [count],
  );

  const showPrevious = useCallback((): void => {
    goTo(current - 1);
  }, [goTo, current]);
  const showNext = useCallback((): void => {
    goTo(current + 1);
  }, [goTo, current]);

  return { trackRef, current, showPrevious, showNext };
}
