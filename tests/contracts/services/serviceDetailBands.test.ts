/**
 * @file band grid placement helper.
 */

import { describe, expect, it } from "vitest";
import {
  buildServiceDetailGrid,
  serviceDetailGridRows,
  type ServiceDetailBand,
  type ServiceDetailReveal,
  type ServiceDetailVisual,
} from "../../../src/contracts/services/serviceDetailBands";

function img(src: string, after: number): ServiceDetailVisual {
  return {
    kind: "image",
    src,
    alt: "alt",
    shape: "landscape",
    phoneAfterSectionIndex: after,
  };
}

const reveal = {} as ServiceDetailReveal;

describe("buildServiceDetailGrid", () => {
  // design: service-pages — Interior
  it("places the interior bands", () => {
    const bands: ServiceDetailBand[] = [
      {
        sectionIndexes: [0, 1, 2],
        visual: img("1.avif", 1),
        visualSide: "end",
      },
      { sectionIndexes: [], visual: img("2.avif", 5) },
      {
        sectionIndexes: [3, 4, 5],
        visual: img("3.avif", 3),
        visualSide: "start",
      },
    ];
    expect(buildServiceDetailGrid(bands)).toEqual([
      { kind: "section", index: 0, row: 2, column: 1, rowSpan: 1 },
      { kind: "section", index: 1, row: 3, column: 1, rowSpan: 1 },
      { kind: "visual", index: 0, row: 1, column: 2, rowSpan: 5 },
      { kind: "section", index: 2, row: 4, column: 1, rowSpan: 1 },
      { kind: "section", index: 3, row: 8, column: 2, rowSpan: 1 },
      { kind: "visual", index: 2, row: 7, column: 1, rowSpan: 5 },
      { kind: "section", index: 4, row: 9, column: 2, rowSpan: 1 },
      { kind: "section", index: 5, row: 10, column: 2, rowSpan: 1 },
      { kind: "visual", index: 1, row: 6, column: 0, rowSpan: 1 },
    ]);
  });
});

describe("buildServiceDetailGrid exterior", () => {
  // design: service-pages — Exterior
  it("places the exterior bands", () => {
    const bands: ServiceDetailBand[] = [
      {
        sectionIndexes: [0],
        visual: { kind: "reveal", reveal, phoneAfterSectionIndex: -1 },
        visualSide: "end",
      },
      { sectionIndexes: [1, 2], visual: img("e.avif", 0), visualSide: "start" },
    ];
    expect(buildServiceDetailGrid(bands)).toEqual([
      { kind: "visual", index: 0, row: 1, column: 2, rowSpan: 1 },
      { kind: "section", index: 0, row: 1, column: 1, rowSpan: 1 },
      { kind: "visual", index: 1, row: 2, column: 1, rowSpan: 4 },
      { kind: "section", index: 1, row: 3, column: 2, rowSpan: 1 },
      { kind: "section", index: 2, row: 4, column: 2, rowSpan: 1 },
    ]);
  });
});

describe("buildServiceDetailGrid bathroom", () => {
  // design: service-pages — Bathroom
  it("places one band with the compare visual beside the whole text", () => {
    const bands: ServiceDetailBand[] = [
      {
        sectionIndexes: [0, 1, 2, 3],
        visual: {
          kind: "compare",
          beforeSrc: "b",
          beforeAlt: "b",
          afterSrc: "a",
          afterAlt: "a",
          sliderLabel: "s",
          phoneAfterSectionIndex: -1,
        },
        visualSide: "end",
      },
    ];
    expect(buildServiceDetailGrid(bands)).toEqual([
      { kind: "visual", index: 0, row: 1, column: 2, rowSpan: 4 },
      { kind: "section", index: 0, row: 1, column: 1, rowSpan: 1 },
      { kind: "section", index: 1, row: 2, column: 1, rowSpan: 1 },
      { kind: "section", index: 2, row: 3, column: 1, rowSpan: 1 },
      { kind: "section", index: 3, row: 4, column: 1, rowSpan: 1 },
    ]);
  });
});

describe("buildServiceDetailGrid text-only and invalid bands", () => {
  // design: service-pages — Interior
  it("gives a sections-only band the full width", () => {
    const bands: ServiceDetailBand[] = [
      { sectionIndexes: [0], visual: img("a.avif", 0), visualSide: "end" },
      { sectionIndexes: [1, 2] },
      { sectionIndexes: [3], visual: img("b.avif", 3), visualSide: "start" },
    ];
    expect(buildServiceDetailGrid(bands)).toEqual([
      { kind: "section", index: 0, row: 2, column: 1, rowSpan: 1 },
      { kind: "visual", index: 0, row: 1, column: 2, rowSpan: 3 },
      { kind: "section", index: 1, row: 4, column: 0, rowSpan: 1 },
      { kind: "section", index: 2, row: 5, column: 0, rowSpan: 1 },
      { kind: "section", index: 3, row: 7, column: 2, rowSpan: 1 },
      { kind: "visual", index: 2, row: 6, column: 1, rowSpan: 3 },
    ]);
  });

  // design: service-pages — Interior
  it("throws when a band with sections and a visual has no visualSide", () => {
    const bands: ServiceDetailBand[] = [
      { sectionIndexes: [0], visual: img("a.avif", 0) },
    ];
    expect(() => buildServiceDetailGrid(bands)).toThrow(
      /band 0 has sections and a visual but no visualSide/,
    );
  });
});

describe("serviceDetailGridRows", () => {
  // design: service-pages — Interior
  it("puts flexible spacers around the text beside a photo only", () => {
    const bands: ServiceDetailBand[] = [
      {
        sectionIndexes: [0],
        visual: { kind: "reveal", reveal, phoneAfterSectionIndex: -1 },
        visualSide: "end",
      },
      { sectionIndexes: [1, 2], visual: img("a.avif", 2), visualSide: "end" },
      { sectionIndexes: [], visual: img("b.avif", 1) },
    ];
    expect(serviceDetailGridRows(bands)).toBe("auto 1fr auto auto 1fr auto");
  });
});

describe("buildServiceDetailGrid lead visual", () => {
  // design: service-pages — Stairs
  it("orders a visual above the intro first, desktop cell unchanged", () => {
    const bands: ServiceDetailBand[] = [
      { sectionIndexes: [0], visual: img("a.avif", -1), visualSide: "end" },
      { sectionIndexes: [1], visual: img("b.avif", -2), visualSide: "end" },
    ];
    expect(
      buildServiceDetailGrid(bands).map((item) => [item.kind, item.index]),
    ).toEqual([
      ["visual", 1],
      ["visual", 0],
      ["section", 0],
      ["section", 1],
    ]);
  });
});
