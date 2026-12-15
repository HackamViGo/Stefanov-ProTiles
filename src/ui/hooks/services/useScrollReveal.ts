/**
 * @file scroll progress for a layer-reveal section.
 */
"use client";

import {
  animate,
  useMotionValue,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, type RefObject } from "react";
import type { ServiceDetailReveal } from "@/contracts/services/serviceDetailBands";
import { useMatchMedia } from "@/ui/hooks/shared/useMatchMedia";

/** Same breakpoint as the two-column rules in `reveal.css`. */
const WIDE_QUERY = "(min-width: 900px)";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Part of the reveal that must be in view before the phone run starts. */
const AUTOPLAY_THRESHOLD = 0.4;

/**
 * Wide screens: the track is as tall as the text column. It starts below 260px
 * from the top, so the base photo is bare on load; it ends before the frame unpins.
 */
const WIDE_OFFSET: ["start 260px", "end 108%"] = ["start 260px", "end 108%"];

/**
 * Wide screens, a reveal with its own crop: the frame is shorter than the screen
 * and the text beside it barely longer, so the run starts with the first scroll
 * and lasts until the frame unpins. With the offsets above it was over in a third
 * of that.
 */
const WIDE_CROPPED_OFFSET: ["start 400px", "end 95%"] = [
  "start 400px",
  "end 95%",
];

/** Narrow screens: the reveal runs over its own tall track. */
const NARROW_OFFSET: ["start start", "end end"] = ["start start", "end end"];

type ScrollRevealMotion = {
  /** Target scroll progress (0–1) for the reveal track. */
  progress: MotionValue<number>;
  /** Progress segment width for one layer or the final crossfade. */
  segmentSize: number;
};

/** What moves the progress: the scroll, one timed run, or nothing. */
type RevealSource = "scroll" | "autoplay" | "final";

/**
 * Picks the clock of a reveal.
 *
 * @param wide - Whether the two-column layout applies.
 * @param reducedMotion - Whether the visitor asked for reduced motion.
 * @param autoplaySeconds - Length of the phone run; absent means phones scroll.
 * @returns `final` under reduced motion, `autoplay` on a phone with a run length, else `scroll`.
 */
export function revealSource(
  wide: boolean,
  reducedMotion: boolean,
  autoplaySeconds: number | undefined,
): RevealSource {
  if (reducedMotion) return "final";
  if (!wide && autoplaySeconds !== undefined) return "autoplay";
  return "scroll";
}

/**
 * Starts a run the first time enough of `element` is in view.
 *
 * @param element - The reveal on the page.
 * @param start - Begins the run and returns its stop function.
 * @returns Cleanup that disconnects the observer and stops a started run.
 */
export function observeRevealAutoplay(
  element: Element,
  start: () => () => void,
): () => void {
  let stop: (() => void) | undefined;
  const observer = new IntersectionObserver(
    (entries) => {
      // The first callback fires for any overlap, so the ratio is checked here.
      const inView = entries.some(
        (entry) => entry.intersectionRatio >= AUTOPLAY_THRESHOLD,
      );
      if (!inView || stop !== undefined) return;
      observer.disconnect();
      stop = start();
    },
    { threshold: AUTOPLAY_THRESHOLD },
  );
  observer.observe(element);
  return () => {
    observer.disconnect();
    stop?.();
  };
}

/**
 * Binds scroll progress to a reveal track.
 *
 * @param trackRef - Element whose height defines scroll length.
 * @param reveal - Reveal whose layers, plus the final photo, share the timeline.
 * @returns Progress from the current source and per-segment size for the timeline.
 */
export function useScrollReveal(
  trackRef: RefObject<HTMLElement | null>,
  reveal: ServiceDetailReveal,
): ScrollRevealMotion {
  const wide = useMatchMedia(WIDE_QUERY, false);
  const wideOffset =
    reveal.cropHeight === undefined ? WIDE_OFFSET : WIDE_CROPPED_OFFSET;
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: wide ? wideOffset : NARROW_OFFSET,
  });

  // `motion` keeps the native scroll timeline of the first offset (the server
  // renders the narrow one). A derived value drops it, so the offset can change.
  const scrolled = useTransform(scrollYProgress, (value) => value);

  const reducedMotion = useMatchMedia(REDUCED_MOTION_QUERY, false);
  const seconds = reveal.phoneAutoplaySeconds;
  const source = revealSource(wide, reducedMotion, seconds);
  const timed = useMotionValue(0);

  useEffect(() => {
    if (source === "final") timed.set(1);
    if (source !== "autoplay" || seconds === undefined) return undefined;
    const element = trackRef.current;
    if (element === null) {
      throw new Error("reveal autoplay: the track element is not mounted");
    }
    return observeRevealAutoplay(element, () => {
      const run = animate(timed, 1, { duration: seconds, ease: "linear" });
      return () => {
        run.stop();
      };
    });
  }, [source, seconds, timed, trackRef]);

  return {
    progress: source === "scroll" ? scrolled : timed,
    // One segment per layer; the final photo owns the last one.
    segmentSize: 1 / (reveal.layers.length + 1),
  };
}
