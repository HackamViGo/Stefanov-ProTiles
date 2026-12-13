/**
 * @file tracks and moves the home project cover track (C14-10).
 */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  coverIndexFromScroll,
  planCoverStep,
  wrapCoverIndex,
} from "@/contracts/home/projectCovers";

/**
 * Listens to the track: reports the cover shown, clears a reached arrow
 * target, and jumps from the repeat of the first cover back to the real one.
 *
 * @param track - The scrolling track.
 * @param count - Number of real covers.
 * @param targetRef - Slide an arrow is moving to, or null.
 * @param setCurrent - Receives the cover shown, in `0..count-1`.
 * @returns Removes the listeners.
 */
function followTrack(
  track: HTMLDivElement,
  count: number,
  targetRef: RefObject<number | null>,
  setCurrent: (index: number) => void,
): () => void {
  const slideCount = count > 1 ? count + 1 : count;
  const onScroll = (): void => {
    const slide = coverIndexFromScroll(
      track.scrollLeft,
      track.clientWidth,
      slideCount,
    );
    if (targetRef.current === slide) targetRef.current = null;
    // WHY the exact end: the repeat is the last slide, so a scroll that
    // reached it has stopped there (a half-way swipe has not). It looks
    // like cover 0, so the jump back is not seen. A pending "previous"
    // target means the jump onto the repeat was ours: keep going.
    const atRepeat =
      count > 1 && track.scrollLeft >= count * track.clientWidth - 1;
    if (atRepeat && targetRef.current === null) {
      track.scrollTo({ left: 0, behavior: "instant" });
    }
    setCurrent(wrapCoverIndex(slide, count));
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
}

/**
 * Follows the scroll position of the looped cover track and moves it by one
 * cover. The track ends with a repeat of the first cover (rendered when
 * `count > 1`); reaching it jumps back to the real first cover unseen.
 * Smooth scrolling comes from CSS.
 *
 * @param count - Number of real covers.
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
  // Slide an arrow asked for while the smooth scroll is still on its way;
  // a second fast click steps on from there instead of repeating a step.
  const targetRef = useRef<number | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (track === null) return undefined;
    return followTrack(track, count, targetRef, setCurrent);
  }, [count]);

  const step = useCallback(
    (direction: 1 | -1): void => {
      const track = trackRef.current;
      if (track === null) return;
      const plan = planCoverStep(
        targetRef.current ?? current,
        direction,
        count,
      );
      if (plan.jumpTo !== null) {
        track.scrollTo({
          left: plan.jumpTo * track.clientWidth,
          behavior: "instant",
        });
      }
      targetRef.current = plan.target;
      track.scrollTo({ left: plan.target * track.clientWidth });
    },
    [count, current],
  );

  const showPrevious = useCallback((): void => {
    step(-1);
  }, [step]);
  const showNext = useCallback((): void => {
    step(1);
  }, [step]);

  return { trackRef, current, showPrevious, showNext };
}
