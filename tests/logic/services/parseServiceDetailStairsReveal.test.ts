/**
 * @file stairs scroll-reveal parser block.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseServiceDetailData } from "../../../src/logic/services/parseServiceDetailData";
import { parseOptionalStairsReveal } from "../../../src/logic/services/parseServiceDetailStairsReveal";

const repoRoot = process.cwd();

const STAIRS_REVEAL_STEPS = [
  {
    src: "/media/services/stairs-reveal/step-1.avif",
    alt: "",
    x: 0,
    y: 1566,
    width: 1202,
    height: 431,
  },
  {
    src: "/media/services/stairs-reveal/step-2.avif",
    alt: "",
    x: 0,
    y: 1096,
    width: 1202,
    height: 645,
  },
  {
    src: "/media/services/stairs-reveal/step-3.avif",
    alt: "",
    x: 0,
    y: 778,
    width: 1202,
    height: 747,
  },
  {
    src: "/media/services/stairs-reveal/step-4.avif",
    alt: "",
    x: 128,
    y: 664,
    width: 1074,
    height: 639,
  },
  {
    src: "/media/services/stairs-reveal/step-5.avif",
    alt: "",
    x: 128,
    y: 536,
    width: 1074,
    height: 527,
  },
  {
    src: "/media/services/stairs-reveal/step-6.avif",
    alt: "",
    x: 826,
    y: 402,
    width: 376,
    height: 379,
  },
  {
    src: "/media/services/stairs-reveal/step-7.avif",
    alt: "",
    x: 1112,
    y: 276,
    width: 90,
    height: 189,
  },
] as const;

function stairsRevealFixture(): Record<string, unknown> {
  return {
    frameWidth: 1202,
    frameHeight: 2060,
    scrollScreens: 4,
    baseSrc: "/media/services/stairs-reveal/base.avif",
    baseAlt: "Стълбище преди облицовка",
    finalSrc: "/media/services/stairs-reveal/final.avif",
    finalAlt: "Облицовано стълбище",
    steps: STAIRS_REVEAL_STEPS,
  };
}

describe("parseOptionalStairsReveal", () => {
  it("parses the stairs-reveal block that stairs.json references", () => {
    const raw = JSON.parse(
      readFileSync(join(repoRoot, "content/services/stairs.json"), "utf8"),
    ) as unknown;
    const model = parseServiceDetailData(raw, "stairs", (ref) => {
      const block = JSON.parse(
        readFileSync(join(repoRoot, `content/services/${ref}.json`), "utf8"),
      ) as unknown;
      const reveal = parseOptionalStairsReveal(block, ref, "stairs");
      if (reveal === undefined) throw new Error(`${ref} is empty`);
      return reveal;
    });
    const visual = model.bands[0]?.visual;
    if (visual?.kind !== "reveal")
      throw new Error("stairs band is not a reveal");
    expect(visual.reveal.steps).toHaveLength(7);
    expect(visual.reveal.baseSrc).toBe(
      "/media/services/stairs-reveal/base.avif",
    );
  });

  it("rejects missing finalAlt", () => {
    const block = stairsRevealFixture();
    delete block["finalAlt"];
    expect(() =>
      parseOptionalStairsReveal(
        block,
        "services/stairs.json.stairsReveal",
        "stairs",
      ),
    ).toThrow(/finalAlt/);
  });

  it("rejects step src/file index mismatch", () => {
    const block = stairsRevealFixture();
    const steps = block["steps"] as Record<string, unknown>[];
    steps[0] = {
      ...steps[0],
      src: "/media/services/stairs-reveal/step-2.avif",
    };
    expect(() =>
      parseOptionalStairsReveal(
        block,
        "services/stairs.json.stairsReveal",
        "stairs",
      ),
    ).toThrow(/step-1\.avif/);
  });
});
