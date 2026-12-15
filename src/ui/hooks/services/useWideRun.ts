/**
 * @file measures a reveal track and keeps its desktop run current.
 */
"use client";

import { useEffect, useState, type RefObject } from "react";
import type { ServiceDetailRevealWideRun } from "@/contracts/services/serviceDetailBands";
import { planWideRun, type WideRun } from "./revealRun";

function measure(
  track: HTMLElement,
  timing: ServiceDetailRevealWideRun | undefined,
): WideRun | undefined {
  const frame = track.querySelector<HTMLElement>(".service-reveal__frame");
  const sticky = track.querySelector<HTMLElement>(".service-reveal__sticky");
  if (frame === null || sticky === null) {
    throw new Error("reveal run: the track has no frame or sticky element");
  }
  const box = track.getBoundingClientRect();
  const style = getComputedStyle(sticky);
  // While the window crosses a breakpoint the CSS can unpin the element before
  // React turns this hook off: there is no desktop run to plan then.
  if (style.position !== "sticky") return undefined;
  const headerHeight = Number.parseFloat(style.top);
  if (!Number.isFinite(headerHeight)) {
    throw new Error("reveal run: the sticky element has no pixel top");
  }
  return planWideRun(
    {
      trackTop: box.top + window.scrollY,
      trackHeight: box.height,
      frameHeight: frame.offsetHeight,
      headerHeight,
      viewportHeight: window.innerHeight,
      maxScroll: document.documentElement.scrollHeight - window.innerHeight,
    },
    timing,
  );
}

/**
 * Plans the desktop run again whenever the page or the window changes size.
 *
 * @param trackRef - The reveal track.
 * @param timing - The manifest's `wideRun`.
 * @param enabled - Whether the scroll drives a two-column reveal now.
 * @returns The run, or `undefined` before the first measurement and when disabled.
 */
export function useWideRun(
  trackRef: RefObject<HTMLElement | null>,
  timing: ServiceDetailRevealWideRun | undefined,
  enabled: boolean,
): WideRun | undefined {
  const [run, setRun] = useState<WideRun>();

  useEffect(() => {
    if (!enabled) return undefined;
    const track = trackRef.current;
    if (track === null) {
      throw new Error("reveal run: the track element is not mounted");
    }
    const update = (): void => {
      const next = measure(track, timing);
      if (next !== undefined) setRun(next);
    };
    // The observer reports once on `observe`, which takes the first measurement.
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    observer.observe(track);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [enabled, timing, trackRef]);

  return enabled ? run : undefined;
}
