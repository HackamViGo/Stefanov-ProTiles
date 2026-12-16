/**
 * @file service detail body: phone order, desktop grid placement, own classes.
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type {
  ServiceDetailBand,
  ServiceDetailVisual,
} from "@/contracts/services/serviceDetailBands";
import type { ServiceDetailSection } from "@/contracts/services/serviceDetailPage";
import { ServiceDetailBody } from "@/ui/components/organisms/services/ServiceDetailBody";

const sections: ServiceDetailSection[] = [0, 1, 2, 3, 4, 5].map((i) => ({
  title: `Section ${String(i)}`,
  paragraphs: [`Text ${String(i)}`],
}));

const intro = { paragraphs: ["Intro text"] };

function image(
  name: string,
  shape: "landscape" | "portrait",
  after: number,
): ServiceDetailVisual {
  return {
    kind: "image",
    src: `/media/${name}.avif`,
    alt: `Alt ${name}`,
    shape,
    phoneAfterSectionIndex: after,
  };
}

const interiorBands: ServiceDetailBand[] = [
  {
    sectionIndexes: [0, 1, 2],
    visualSide: "end",
    visual: image("1", "portrait", 1),
  },
  { sectionIndexes: [], visual: image("2", "landscape", 5) },
  {
    sectionIndexes: [3, 4, 5],
    visualSide: "start",
    visual: image("3", "portrait", 3),
  },
];

function renderInterior(): string {
  return renderToStaticMarkup(
    createElement(ServiceDetailBody, { intro, sections, bands: interiorBands }),
  );
}

/** Section headings and figure sources, in document order. */
function orderedLandmarks(html: string): string[] {
  const found: { at: number; label: string }[] = [];
  for (const m of html.matchAll(/<h2>([^<]*)<\/h2>/g)) {
    found.push({ at: m.index, label: m[1] ?? "" });
  }
  for (const m of html.matchAll(/src="\/media\/([^"]*)"/g)) {
    found.push({ at: m.index, label: `[img ${m[1] ?? ""}]` });
  }
  return found.sort((a, b) => a.at - b.at).map((f) => f.label);
}

/** The grid style of the figure or cell that holds the given marker. */
function styleAround(html: string, marker: string): string {
  const children = html.split(/(?=<figure |<div class="service-detail__cell")/);
  const child = children.find((chunk) => chunk.includes(marker));
  const style = /style="([^"]*)"/.exec(child ?? "")?.[1];
  if (style === undefined) throw new Error(`no styled child holds ${marker}`);
  return style;
}

describe("ServiceDetailBody", () => {
  // design: service-pages — Interior
  it("renders the phone order: sections in order with each visual after its section", () => {
    expect(orderedLandmarks(renderInterior())).toEqual([
      "Section 0",
      "Section 1",
      "[img 1.avif]",
      "Section 2",
      "Section 3",
      "[img 3.avif]",
      "Section 4",
      "Section 5",
      "[img 2.avif]",
    ]);
  });

  // design: service-pages — Interior
  it("renders the intro before every section", () => {
    const html = renderInterior();
    expect(html.indexOf("Intro text")).toBeGreaterThan(-1);
    expect(html.indexOf("Intro text")).toBeLessThan(html.indexOf("Section 0"));
  });

  // design: service-pages — Interior
  it("marks a statement intro with its own class and keeps the line breaks", () => {
    const html = renderToStaticMarkup(
      createElement(ServiceDetailBody, {
        intro: { paragraphs: ["Line one.\nLine two."], statement: true },
        sections,
        bands: interiorBands,
      }),
    );
    expect(html).toContain(
      "service-detail__block service-detail__block--intro service-detail__block--statement",
    );
    expect(html).toContain("Line one.\nLine two.");
    expect(renderInterior()).not.toContain("service-detail__block--statement");
  });

  // design: service-pages — Code
  it("writes the desktop grid position of every child as an inline style", () => {
    const html = renderInterior();
    expect(styleAround(html, 'src="/media/1.avif"')).toContain(
      "grid-row:1 / span 5",
    );
    expect(styleAround(html, 'src="/media/1.avif"')).toContain("grid-column:2");
    expect(styleAround(html, 'src="/media/2.avif"')).toContain(
      "grid-column:1 / -1",
    );
    expect(styleAround(html, 'src="/media/2.avif"')).toContain(
      "grid-row:6 / span 1",
    );
    expect(styleAround(html, 'src="/media/3.avif"')).toContain(
      "grid-row:7 / span 5",
    );
    expect(styleAround(html, 'src="/media/3.avif"')).toContain("grid-column:1");
    expect(styleAround(html, "Section 0</h2>")).toContain("grid-column:1");
    expect(styleAround(html, "Section 4</h2>")).toContain("grid-column:2");
  });

  // design: service-pages — Code
  it("marks each image figure with its shape", () => {
    const html = renderInterior();
    expect(html).toContain('data-shape="portrait"');
    expect(html).toContain('data-shape="landscape"');
  });
});

describe("ServiceDetailBody other visuals", () => {
  // design: service-pages — Bathroom
  it("renders a compare visual before the first section", () => {
    const html = renderToStaticMarkup(
      createElement(ServiceDetailBody, {
        intro,
        sections: sections.slice(0, 2),
        bands: [
          {
            sectionIndexes: [0, 1],
            visualSide: "end",
            visual: {
              kind: "compare",
              beforeSrc: "/media/before.avif",
              beforeAlt: "Before alt",
              afterSrc: "/media/after.avif",
              afterAlt: "After alt",
              sliderLabel: "Slider",
              phoneAfterSectionIndex: -1,
            },
          },
        ],
      }),
    );
    expect(orderedLandmarks(html)).toEqual([
      "[img before.avif]",
      "[img after.avif]",
      "Section 0",
      "Section 1",
    ]);
    expect(html).toContain('aria-label="Slider"');
  });
});

describe("ServiceDetailBody reveal", () => {
  // design: service-pages — Stairs
  it("renders the reveal slot for a reveal visual and nothing else in the figure", () => {
    const html = renderToStaticMarkup(
      createElement(ServiceDetailBody, {
        intro,
        sections: sections.slice(0, 1),
        bands: [
          {
            sectionIndexes: [0],
            visualSide: "end",
            visual: {
              kind: "reveal",
              phoneAfterSectionIndex: -1,
              reveal: {
                frameWidth: 1,
                frameHeight: 1,
                scrollScreens: 2,
                baseSrc: "/b.avif",
                baseAlt: "b",
                finalSrc: "/f.avif",
                finalAlt: "f",
                layers: [],
              },
            },
          },
        ],
        revealSlot: createElement("div", { id: "slot" }, "REVEAL"),
      }),
    );
    expect(html).toContain('<div id="slot">REVEAL</div>');
    expect(html).not.toContain("/b.avif");
  });
});

describe("ServiceDetailBody classes", () => {
  // design: service-pages — Code
  it("uses no about-us class", () => {
    expect(renderInterior()).not.toContain("about-us");
  });
});

describe("ServiceDetailBody devNote", () => {
  // design: service-pages — Code
  it("draws the note under the intro only when given one", () => {
    const withNote = renderToStaticMarkup(
      createElement(ServiceDetailBody, {
        intro,
        sections,
        bands: interiorBands,
        devNote: "Dev only note",
      }),
    );
    expect(withNote).toContain("Dev only note");
    expect(withNote.indexOf("Intro text")).toBeLessThan(
      withNote.indexOf("Dev only note"),
    );
    expect(renderInterior()).not.toContain("service-detail__dev-note");
  });
});
