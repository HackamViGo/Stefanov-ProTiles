/**
 * @file band model and grid placement for the `/services/<slug>` pages.
 */

/** One composited layer in a scroll-reveal visual. */
export type ServiceDetailRevealLayer = {
  /** AVIF path under `/media/…`. */
  src: string;
  /** Alt text (empty when decorative). */
  alt: string;
  /** Left offset in frame pixels. */
  x: number;
  /** Top offset in frame pixels. */
  y: number;
  /** Layer width in frame pixels. */
  width: number;
  /** Layer height in frame pixels. */
  height: number;
};

/** Desktop scroll timing of a reveal. */
export type ServiceDetailRevealWideRun = {
  /** The run starts when the track top is this many px below the screen top. */
  startTop: number;
  /** It ends when the track bottom is at this share of the screen height. */
  endBottom: number;
  /** Shortest run in scroll px. */
  minPx: number;
};

/** Scroll-driven layer reveal shown as a band visual. */
export type ServiceDetailReveal = {
  /** Compositing frame width (px). */
  frameWidth: number;
  /** Compositing frame height (px). */
  frameHeight: number;
  /** Scroll track length as a multiple of viewport height. */
  scrollScreens: number;
  /** Base photo before tiling. */
  baseSrc: string;
  /** Alt text for the base (untiled) photo. */
  baseAlt: string;
  /** Finished photo crossfade target. */
  finalSrc: string;
  /** Alt text for the finished photo. */
  finalAlt: string;
  /** Layers in laying order. */
  layers: ServiceDetailRevealLayer[];
  /** Desktop timing; absent means the default. */
  wideRun?: ServiceDetailRevealWideRun;
  /** Frame pixels shown, from the top down; absent means the stage-crop default. */
  cropHeight?: number;
  /** Seconds for the phone autoplay run; absent means phone scrolls too. */
  phoneAutoplaySeconds?: number;
};

/** `phoneAfterSectionIndex` of a visual that leads the page on a phone. */
export const BEFORE_INTRO = -2;

/**
 * The visual of a band. `phoneAfterSectionIndex` is the section it follows on
 * a phone; -1 means right after the intro, before section 0, and
 * {@link BEFORE_INTRO} means above the intro.
 */
export type ServiceDetailVisual =
  | {
      kind: "image";
      src: string;
      alt: string;
      shape: "landscape" | "portrait";
      /**
       * Share (0-100) of the removed width cut from the left when the photo is
       * cropped to its shape; absent means the whole photo shows, uncropped.
       */
      focusX?: number;
      phoneAfterSectionIndex: number;
    }
  | {
      kind: "compare";
      beforeSrc: string;
      beforeAlt: string;
      afterSrc: string;
      afterAlt: string;
      sliderLabel: string;
      phoneAfterSectionIndex: number;
    }
  | {
      kind: "reveal";
      reveal: ServiceDetailReveal;
      phoneAfterSectionIndex: number;
    };

/** A run of sections laid out beside (or without) one visual. */
export type ServiceDetailBand = {
  /** Section indexes in this band; empty for a full-width visual. */
  sectionIndexes: number[];
  /** The band's visual, when it has one. */
  visual?: ServiceDetailVisual;
  /** Which side the visual takes at ≥900px; required with sections and a visual. */
  visualSide?: "start" | "end";
};

/** One placed element of the band grid, in phone DOM order. */
export type ServiceDetailGridItem = {
  /** Whether the item is a text section or a band visual. */
  kind: "section" | "visual";
  /** Section index, or the index of the band that owns the visual. */
  index: number;
  /** 1-based grid row at ≥900px. */
  row: number;
  /** 1-based grid column at ≥900px; 0 means "span both columns". */
  column: number;
  /** Number of grid rows the item spans. */
  rowSpan: number;
};

type PlacedVisual = { item: ServiceDetailGridItem; after: number };

/** Column of a band's sections: 0 (both columns) unless a visual shares the row. */
function sectionColumnOf(band: ServiceDetailBand, bandIndex: number): number {
  if (band.visual === undefined || band.sectionIndexes.length === 0) return 0;
  if (band.visualSide === "start") return 2;
  if (band.visualSide === "end") return 1;
  throw new Error(
    `band ${String(bandIndex)} has sections and a visual but no visualSide`,
  );
}

/** A photo beside text gets a flexible spacer row above and below the text. */
function spacerRowsOf(band: ServiceDetailBand): number {
  const beside =
    band.visual?.kind === "image" && band.sectionIndexes.length > 0;
  return beside ? 1 : 0;
}

/**
 * Desktop row tracks of the band grid. The spacers take up the height a photo
 * has over its text, so the sections stay together, centred beside it.
 *
 * @param bands - Bands in page order.
 * @returns A `grid-template-rows` value matching {@link buildServiceDetailGrid}.
 */
export function serviceDetailGridRows(bands: ServiceDetailBand[]): string {
  return bands
    .flatMap((band) => {
      const content = Array<string>(
        Math.max(band.sectionIndexes.length, 1),
      ).fill("auto");
      return spacerRowsOf(band) === 0 ? content : ["1fr", ...content, "1fr"];
    })
    .join(" ");
}

function placeBand(
  band: ServiceDetailBand,
  bandIndex: number,
  startRow: number,
  out: { sections: ServiceDetailGridItem[]; visuals: PlacedVisual[] },
): number {
  const count = band.sectionIndexes.length;
  const sectionColumn = sectionColumnOf(band, bandIndex);
  const spacer = spacerRowsOf(band);
  const rows = Math.max(count, 1) + 2 * spacer;
  band.sectionIndexes.forEach((index, offset) => {
    out.sections.push({
      kind: "section",
      index,
      row: startRow + spacer + offset,
      column: sectionColumn,
      rowSpan: 1,
    });
  });
  if (band.visual !== undefined) {
    out.visuals.push({
      after: band.visual.phoneAfterSectionIndex,
      item: {
        kind: "visual",
        index: bandIndex,
        row: startRow,
        column: count === 0 ? 0 : 3 - sectionColumn,
        rowSpan: rows,
      },
    });
  }
  return startRow + rows;
}

/**
 * Places bands on a two-column grid and returns the items in phone DOM order:
 * visuals after the intro first, then each section followed by its visuals.
 *
 * @param bands - Bands in page order.
 * @returns Grid items with 1-based row/column coordinates.
 */
export function buildServiceDetailGrid(
  bands: ServiceDetailBand[],
): ServiceDetailGridItem[] {
  const sections: ServiceDetailGridItem[] = [];
  const visuals: PlacedVisual[] = [];
  let row = 1;
  bands.forEach((band, bandIndex) => {
    row = placeBand(band, bandIndex, row, { sections, visuals });
  });
  const visualsAfter = (after: number): ServiceDetailGridItem[] =>
    visuals.filter((v) => v.after === after).map((v) => v.item);
  const ordered = [...sections].sort((a, b) => a.index - b.index);
  return [
    ...visualsAfter(BEFORE_INTRO),
    ...visualsAfter(-1),
    ...ordered.flatMap((section) => [section, ...visualsAfter(section.index)]),
  ];
}
