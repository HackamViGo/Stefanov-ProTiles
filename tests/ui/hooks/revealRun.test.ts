/**
 * @file the desktop scroll range of a layer reveal, across screen heights.
 */

import { describe, expect, it } from "vitest";
import {
  planWideRun,
  wideProgress,
  type WideRunGeometry,
} from "../../../src/ui/hooks/services/revealRun";

const DECK_TIMING = { startTop: 400, endBottom: 0.95, minPx: 500 };

/** As measured on the pages; `maxScroll` leaves room for the rest of the page. */
function deck(viewportHeight: number): WideRunGeometry {
  return {
    trackTop: 413,
    trackHeight: 1000,
    frameHeight: Math.min(787, viewportHeight - 72),
    headerHeight: 72,
    viewportHeight,
    maxScroll: 3400 - viewportHeight,
  };
}

function stairs(viewportHeight: number): WideRunGeometry {
  return {
    ...deck(viewportHeight),
    trackTop: 353,
    trackHeight: 949,
    frameHeight: Math.min(804, viewportHeight - 72),
  };
}

function scrollRun(geometry: WideRunGeometry, timing?: typeof DECK_TIMING) {
  const run = planWideRun(geometry, timing);
  if (run.kind !== "scroll") throw new Error(`expected a scroll run`);
  return run;
}

describe("planWideRun", () => {
  // design: service-pages — Exterior
  it.each([768, 900, 1080, 1440])(
    "keeps the deck bare at scroll 0 and 500px long at height %i",
    (height) => {
      const run = scrollRun(deck(height), DECK_TIMING);
      expect(wideProgress(0, run)).toBe(0);
      expect(run.endY - run.startY).toBeGreaterThanOrEqual(500);
      expect(wideProgress(run.endY, run)).toBe(1);
    },
  );

  // design: service-pages — Stairs
  it.each([768, 900, 1080, 1440])(
    "keeps the stairs bare at scroll 0 with a positive run at height %i",
    (height) => {
      const run = scrollRun(stairs(height));
      expect(wideProgress(0, run)).toBe(0);
      expect(run.endY - run.startY).toBeGreaterThanOrEqual(230);
      expect(wideProgress(run.endY, run)).toBe(1);
    },
  );

  // design: service-pages — Stairs
  it("keeps the stairs range at 1280x900", () => {
    const run = scrollRun(stairs(900));
    expect(run.startY).toBe(93);
    expect(run.endY).toBeCloseTo(330);
  });

  // design: service-pages — Exterior
  it("times the run when the text is too short to scroll through", () => {
    const short = { ...deck(900), trackTop: 100, trackHeight: 787 };
    expect(planWideRun(short, DECK_TIMING)).toEqual({ kind: "timed" });
  });

  // design: service-pages — Exterior
  it("times the run when the page cannot scroll to its end", () => {
    const page = { ...deck(1440), maxScroll: 200 };
    expect(planWideRun(page, DECK_TIMING)).toEqual({ kind: "timed" });
  });
});
