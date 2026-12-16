/**
 * @file band parser validation.
 */

import { describe, expect, it } from "vitest";
import type { ServiceDetailReveal } from "../../../src/contracts/services/serviceDetailBands";
import { parseServiceDetailBands } from "../../../src/logic/services/parseServiceDetailBands";

const PATH = "content/services/x.json bands";
const stubReveal = { frameWidth: 1 } as ServiceDetailReveal;
const resolve = (): ServiceDetailReveal => stubReveal;

const image = (after: number, shape = "landscape") => ({
  kind: "image",
  src: "/media/a.avif",
  alt: "a",
  shape,
  phoneAfterSectionIndex: after,
});

function run(bands: unknown, count: number) {
  return () => parseServiceDetailBands(bands, PATH, count, resolve);
}

describe("parseServiceDetailBands", () => {
  // design: service-pages — Code
  it("parses valid bands and resolves a revealRef", () => {
    const parsed = parseServiceDetailBands(
      [
        {
          sectionIndexes: [0, 1],
          visual: {
            kind: "reveal",
            revealRef: "stairs",
            phoneAfterSectionIndex: -1,
          },
          visualSide: "end",
        },
        { sectionIndexes: [], visual: image(1) },
      ],
      PATH,
      2,
      resolve,
    );
    expect(parsed[0]?.visual).toEqual({
      kind: "reveal",
      reveal: stubReveal,
      phoneAfterSectionIndex: -1,
    });
    expect(parsed[1]).toEqual({ sectionIndexes: [], visual: image(1) });
  });

  // design: service-pages — Code
  it("throws when a section belongs to no band", () => {
    expect(
      run([{ sectionIndexes: [0, 1], visual: image(0), visualSide: "end" }], 3),
    ).toThrow(/covers 2 of 3 sections/);
  });

  // design: service-pages — Code
  it("throws when a section belongs to two bands", () => {
    expect(
      run(
        [
          { sectionIndexes: [0, 1], visual: image(0), visualSide: "end" },
          { sectionIndexes: [1, 2], visual: image(1), visualSide: "end" },
        ],
        3,
      ),
    ).toThrow(/\[1\] lists section 1 twice/);
  });

  // design: service-pages — Code
  it("throws when the band indexes are not 0..n-1 in order", () => {
    expect(
      run([{ sectionIndexes: [1, 0], visual: image(0), visualSide: "end" }], 2),
    ).toThrow(/\[0\] lists section 1 where 0 was expected/);
  });
});

describe("parseServiceDetailBands lead visual", () => {
  // design: service-pages — Stairs
  it("accepts -2, a visual above the intro", () => {
    const bands = run(
      [{ sectionIndexes: [0], visual: image(-2), visualSide: "end" }],
      1,
    )();
    expect(bands[0]?.visual?.phoneAfterSectionIndex).toBe(-2);
  });
});

describe("parseServiceDetailBands visuals", () => {
  // design: service-pages — Code
  it("throws when phoneAfterSectionIndex is out of range", () => {
    const band = (after: number) => [
      { sectionIndexes: [0], visual: image(after), visualSide: "end" },
    ];
    expect(run(band(-3), 1)).toThrow(/\[0\]\.visual\.phoneAfterSectionIndex/);
    expect(run(band(1), 1)).toThrow(/\[0\]\.visual\.phoneAfterSectionIndex/);
  });

  // design: service-pages — Code
  it("throws when two visuals share phoneAfterSectionIndex", () => {
    expect(
      run(
        [
          { sectionIndexes: [0], visual: image(0), visualSide: "end" },
          { sectionIndexes: [1], visual: image(0), visualSide: "end" },
        ],
        2,
      ),
    ).toThrow(
      /\[1\]\.visual\.phoneAfterSectionIndex 0 is already used by band 0/,
    );
  });

  // design: service-pages — Code
  it("throws when a band without sections has no visual", () => {
    expect(
      run(
        [
          { sectionIndexes: [0], visual: image(0), visualSide: "end" },
          { sectionIndexes: [] },
        ],
        1,
      ),
    ).toThrow(/\[1\] has no sections and no visual/);
  });

  // design: service-pages — Code
  it("throws when a band with sections and a visual has no visualSide", () => {
    expect(run([{ sectionIndexes: [0], visual: image(0) }], 1)).toThrow(
      /\[0\]\.visualSide must be/,
    );
  });

  // design: service-pages — Code
  it("throws when a band without sections carries visualSide", () => {
    expect(
      run([{ sectionIndexes: [], visual: image(0), visualSide: "end" }], 1),
    ).toThrow(/\[0\]\.visualSide is allowed only/);
  });

  // design: service-pages — Code
  it("throws when an image visual has an invalid shape", () => {
    expect(
      run(
        [
          {
            sectionIndexes: [0],
            visual: image(0, "square"),
            visualSide: "end",
          },
        ],
        1,
      ),
    ).toThrow(/\[0\]\.visual\.shape must be "landscape" or "portrait"/);
  });
});

describe("parseServiceDetailBands shape", () => {
  // design: service-pages — Code
  it("throws when bands is not a non-empty array", () => {
    expect(run({}, 1)).toThrow(/bands must be a non-empty array/);
    expect(run([], 1)).toThrow(/bands must be a non-empty array/);
  });

  // design: service-pages — Code
  it("throws when sectionIndexes is not an array", () => {
    expect(run([{ sectionIndexes: 0, visual: image(0) }], 1)).toThrow(
      /\[0\]\.sectionIndexes must be an array/,
    );
  });

  // design: service-pages — Code
  it("throws when a visual kind is unknown", () => {
    const visual = { kind: "video", phoneAfterSectionIndex: 0 };
    expect(
      run([{ sectionIndexes: [0], visual, visualSide: "end" }], 1),
    ).toThrow(/\[0\]\.visual\.kind must be/);
  });
});

const compare = (over: Record<string, unknown> = {}) => ({
  kind: "compare",
  beforeSrc: "/media/b.avif",
  beforeAlt: "before",
  afterSrc: "/media/a.avif",
  afterAlt: "after",
  sliderLabel: "slider",
  phoneAfterSectionIndex: -1,
  ...over,
});

describe("parseServiceDetailBands field checks", () => {
  // design: service-pages — Bathroom
  it("parses a compare visual with all five fields", () => {
    const parsed = parseServiceDetailBands(
      [{ sectionIndexes: [0], visual: compare(), visualSide: "end" }],
      PATH,
      1,
      resolve,
    );
    expect(parsed[0]?.visual).toEqual(compare());
  });

  // design: service-pages — Bathroom
  it.each(["beforeSrc", "beforeAlt", "afterSrc", "afterAlt", "sliderLabel"])(
    "throws when a compare visual lacks %s",
    (field) => {
      expect(
        run(
          [
            {
              sectionIndexes: [0],
              visual: compare({ [field]: undefined }),
              visualSide: "end",
            },
          ],
          1,
        ),
      ).toThrow(new RegExp(`\\[0\\]\\.visual\\.${field} must be a non-empty`));
    },
  );

  // design: service-pages — Code
  it("throws when an image visual lacks src", () => {
    const visual = { ...image(0), src: "" };
    expect(
      run([{ sectionIndexes: [0], visual, visualSide: "end" }], 1),
    ).toThrow(/\[0\]\.visual\.src must be a non-empty/);
  });

  // design: service-pages — Code
  it("throws when a reveal visual has an empty revealRef", () => {
    const visual = { kind: "reveal", revealRef: "", phoneAfterSectionIndex: 0 };
    expect(
      run([{ sectionIndexes: [0], visual, visualSide: "end" }], 1),
    ).toThrow(/\[0\]\.visual\.revealRef must be a non-empty/);
  });
});

describe("parseServiceDetailBands index checks", () => {
  // design: service-pages — Code
  it("throws when a sectionIndexes element is a string or negative", () => {
    const band = (sectionIndexes: unknown[]) => [
      { sectionIndexes, visual: image(0), visualSide: "end" },
    ];
    expect(run(band(["0"]), 1)).toThrow(
      /sectionIndexes\[0\] must be a non-negative integer/,
    );
    expect(run(band([-1]), 1)).toThrow(
      /sectionIndexes\[0\] must be a non-negative integer/,
    );
  });

  // design: service-pages — Code
  it("throws when phoneAfterSectionIndex is not an integer", () => {
    expect(
      run(
        [{ sectionIndexes: [0, 1], visual: image(0.5), visualSide: "end" }],
        2,
      ),
    ).toThrow(/\[0\]\.visual\.phoneAfterSectionIndex must be an integer/);
  });

  // design: service-pages — Code
  it("throws when a band is not an object", () => {
    expect(run(["x"], 1)).toThrow(/bands\[0\] must be a JSON object/);
  });

  // design: service-pages — Code
  it("keeps a valid focusX and rejects one out of range", () => {
    const band = (focusX: unknown) => [
      {
        sectionIndexes: [0],
        visual: { ...image(0, "portrait"), focusX },
        visualSide: "start",
      },
    ];
    const parsed = parseServiceDetailBands(band(33.3), PATH, 1, resolve);
    expect(parsed[0]?.visual).toMatchObject({ focusX: 33.3 });
    expect(run(band(101), 1)).toThrow(/\[0\]\.visual\.focusX must be/);
    expect(run(band("left"), 1)).toThrow(/\[0\]\.visual\.focusX must be/);
  });
});
