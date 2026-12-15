/**
 * @file which clock drives a layer reveal, and when the phone run starts.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  observeRevealAutoplay,
  revealSource,
} from "../../../src/ui/hooks/services/useScrollReveal";

type Callback = (entries: { intersectionRatio: number }[]) => void;

/** Stands in for the browser observer and hands the test its callback. */
function stubObserver() {
  const seen = {
    callback: undefined as Callback | undefined,
    threshold: undefined as unknown,
    observe: vi.fn(),
    disconnect: vi.fn(),
  };
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe = seen.observe;
      disconnect = seen.disconnect;
      constructor(callback: Callback, options: { threshold: unknown }) {
        seen.callback = callback;
        seen.threshold = options.threshold;
      }
    },
  );
  return seen;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("revealSource", () => {
  // design: service-pages — Exterior
  it("drives progress from scroll at 900px and wider", () => {
    expect(revealSource(true, false, 7)).toBe("scroll");
  });

  // design: service-pages — Exterior
  it("runs the reveal by itself below 900px", () => {
    expect(revealSource(false, false, 7)).toBe("autoplay");
  });

  // design: service-pages — Exterior
  it("shows the finished state when reduced motion is preferred", () => {
    expect(revealSource(false, true, 7)).toBe("final");
    expect(revealSource(true, true, undefined)).toBe("final");
  });

  // design: service-pages — Stairs
  it("keeps scrolling the progress on phone without phoneAutoplaySeconds", () => {
    expect(revealSource(false, false, undefined)).toBe("scroll");
  });
});

describe("observeRevealAutoplay", () => {
  // design: service-pages — Exterior
  it("starts the run once, when 40% of the reveal is in view", () => {
    const observer = stubObserver();
    const element = {} as Element;
    const start = vi.fn(() => vi.fn());
    observeRevealAutoplay(element, start);
    expect(observer.observe).toHaveBeenCalledWith(element);
    expect(observer.threshold).toBe(0.4);

    observer.callback?.([{ intersectionRatio: 0.1 }]);
    expect(start).not.toHaveBeenCalled();
    observer.callback?.([{ intersectionRatio: 0.4 }]);
    observer.callback?.([{ intersectionRatio: 1 }]);
    expect(start).toHaveBeenCalledTimes(1);
    expect(observer.disconnect).toHaveBeenCalled();
  });

  // design: service-pages — Exterior
  it("stops the run and the observer on cleanup", () => {
    const observer = stubObserver();
    const stop = vi.fn();
    const cleanup = observeRevealAutoplay({} as Element, () => stop);
    observer.callback?.([{ intersectionRatio: 0.5 }]);
    cleanup();
    expect(stop).toHaveBeenCalledTimes(1);
    expect(observer.disconnect).toHaveBeenCalled();
  });
});
