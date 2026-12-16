/**
 * @file scroll-reveal manifest parser.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseServiceDetailData } from "../../../src/logic/services/parseServiceDetailData";
import { parseServiceDetailReveal } from "../../../src/logic/services/parseServiceDetailReveal";

const repoRoot = process.cwd();
const PATH = "services/exterior-deck.json";

function readJson(relative: string): unknown {
  return JSON.parse(readFileSync(join(repoRoot, relative), "utf8")) as unknown;
}

function layer(index: number): Record<string, unknown> {
  return {
    src: `/media/services/deck/plank-${String(index)}.avif`,
    alt: "",
    x: 0,
    y: 1 + index,
    width: 100,
    height: 10,
  };
}

function revealFixture(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    frameWidth: 1202,
    frameHeight: 2060,
    scrollScreens: 4,
    baseSrc: "/media/services/deck/base.avif",
    baseAlt: "Преди",
    finalSrc: "/media/services/deck/final.avif",
    finalAlt: "След",
    layers: [layer(0), layer(1)],
    ...overrides,
  };
}

describe("parseServiceDetailReveal", () => {
  // design: service-pages — Exterior
  it("parses the manifest that stairs.json references", () => {
    const model = parseServiceDetailData(
      readJson("content/services/stairs.json"),
      "stairs",
      (ref) =>
        parseServiceDetailReveal(readJson(`content/services/${ref}.json`), ref),
    );
    const visual = model.bands[0]?.visual;
    if (visual?.kind !== "reveal")
      throw new Error("stairs band is not a reveal");
    expect(visual.reveal.layers).toHaveLength(7);
    expect(visual.reveal.baseSrc).toBe(
      "/media/services/stairs-reveal/base.avif",
    );
    expect(visual.reveal).not.toHaveProperty("phoneAutoplaySeconds");
  });

  // design: service-pages — Exterior
  it("rejects missing finalAlt", () => {
    const block = revealFixture();
    delete block["finalAlt"];
    expect(() => parseServiceDetailReveal(block, PATH)).toThrow(/finalAlt/);
  });

  // design: service-pages — Exterior
  it("accepts a reveal with 36 layers", () => {
    const layers = Array.from({ length: 36 }, (_, index) => layer(index));
    const reveal = parseServiceDetailReveal(revealFixture({ layers }), PATH);
    expect(reveal.layers).toHaveLength(36);
    expect(reveal.layers[35]?.src).toBe("/media/services/deck/plank-35.avif");
  });

  // design: service-pages — Exterior
  it("throws on an empty layer list", () => {
    expect(() =>
      parseServiceDetailReveal(revealFixture({ layers: [] }), PATH),
    ).toThrow(/\.layers must be a non-empty array/);
  });

  // design: service-pages — Exterior
  it("keeps a positive phoneAutoplaySeconds", () => {
    const block = revealFixture({ phoneAutoplaySeconds: 7 });
    expect(parseServiceDetailReveal(block, PATH).phoneAutoplaySeconds).toBe(7);
  });

  // design: service-pages — Exterior
  it("throws when phoneAutoplaySeconds is zero or negative", () => {
    for (const phoneAutoplaySeconds of [0, -1]) {
      expect(() =>
        parseServiceDetailReveal(revealFixture({ phoneAutoplaySeconds }), PATH),
      ).toThrow(/phoneAutoplaySeconds must be a positive number/);
    }
  });

  // design: service-pages — Exterior
  it("rejects layer geometry that is not a whole pixel count", () => {
    for (const bad of [{ x: -1 }, { y: 0 }, { width: 1.5 }, { height: 0 }]) {
      const layers = [{ ...layer(0), ...bad }];
      expect(() =>
        parseServiceDetailReveal(revealFixture({ layers }), PATH),
      ).toThrow(/layers\[0\]\.(x|y|width|height) must be/);
    }
  });

  // design: service-pages — Exterior
  it("rejects scrollScreens outside 2 to 4", () => {
    for (const scrollScreens of [1, 5]) {
      expect(() =>
        parseServiceDetailReveal(revealFixture({ scrollScreens }), PATH),
      ).toThrow(/scrollScreens must be from 2 to 4/);
    }
  });
});

describe("parseServiceDetailReveal cropHeight", () => {
  // design: service-pages — Exterior
  it("accepts a crop no taller than the frame", () => {
    const model = parseServiceDetailReveal(
      revealFixture({ cropHeight: 1600 }),
      PATH,
    );
    expect(model.cropHeight).toBe(1600);
  });

  // design: service-pages — Exterior
  it("rejects a crop taller than the frame", () => {
    expect(() =>
      parseServiceDetailReveal(revealFixture({ cropHeight: 2061 }), PATH),
    ).toThrow(/cropHeight must be at most frameHeight 2060, found 2061/);
  });
});

describe("parseServiceDetailReveal wideRun", () => {
  // design: service-pages — Exterior
  it("parses the desktop timing", () => {
    const wideRun = { startTop: 400, endBottom: 0.95, minPx: 500 };
    const model = parseServiceDetailReveal(revealFixture({ wideRun }), PATH);
    expect(model.wideRun).toEqual(wideRun);
  });

  // design: service-pages — Exterior
  it("rejects a run without a minimum length", () => {
    expect(() =>
      parseServiceDetailReveal(
        revealFixture({ wideRun: { startTop: 400, endBottom: 0.95 } }),
        PATH,
      ),
    ).toThrow(/wideRun\.minPx must be a positive number/);
  });
});
