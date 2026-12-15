/**
 * @file service detail body: intro, then sections and visuals on the band grid.
 */

import type { CSSProperties, ReactElement, ReactNode } from "react";
import {
  BEFORE_INTRO,
  buildServiceDetailGrid,
  type ServiceDetailBand,
  type ServiceDetailGridItem,
  type ServiceDetailVisual,
  serviceDetailGridRows,
} from "@/contracts/services/serviceDetailBands";
import type {
  ServiceDetailIntroData,
  ServiceDetailSection,
} from "@/contracts/services/serviceDetailPage";
import { Container } from "../../atoms/Container";
import { MediaImage } from "../../atoms/MediaImage";
import { BeforeAfterSlide } from "../../molecules/BeforeAfterSlide";
import {
  ServiceDetailIntro,
  ServiceSection,
} from "../../molecules/services/ServiceDetailBlocks";
import { ServiceDetailFigure } from "../../molecules/services/ServiceDetailFigure";

type ServiceDetailBodyProps = {
  intro: ServiceDetailIntroData;
  sections: ServiceDetailSection[];
  bands: ServiceDetailBand[];
  /** The reveal organism, built by the template; an organism imports no organism. */
  revealSlot?: ReactNode;
  /** Temporary note; Logic passes it only under `next dev`. */
  devNote?: string;
};

/** Desktop placement; below 900px the bands are a flex column and this is inert. */
function placement(item: ServiceDetailGridItem): CSSProperties {
  return {
    gridRow: `${String(item.row)} / span ${String(item.rowSpan)}`,
    gridColumn: item.column === 0 ? "1 / -1" : String(item.column),
  };
}

const COMPARE_WIDTH = 512;
const COMPARE_HEIGHT = 683;

/** The before/after slide of a compare visual, with its two photos. */
function compareSlide(
  visual: Extract<ServiceDetailVisual, { kind: "compare" }>,
): ReactElement {
  const photo = (src: string, alt: string): ReactElement => (
    <MediaImage
      src={src}
      alt={alt}
      width={COMPARE_WIDTH}
      height={COMPARE_HEIGHT}
      tier="critical"
    />
  );
  return (
    <BeforeAfterSlide
      sliderLabel={visual.sliderLabel}
      before={photo(visual.beforeSrc, visual.beforeAlt)}
      after={photo(visual.afterSrc, visual.afterAlt)}
    />
  );
}

function GridChild(
  props: ServiceDetailBodyProps & { item: ServiceDetailGridItem },
): ReactElement {
  const { item, sections, bands, revealSlot } = props;
  if (item.kind === "section") {
    const section = sections[item.index];
    if (section === undefined) {
      throw new Error(`grid names section ${String(item.index)}; none exists`);
    }
    return (
      <div className="service-detail__cell" style={placement(item)}>
        <ServiceSection {...section} />
      </div>
    );
  }
  const visual = bands[item.index]?.visual;
  if (visual === undefined) {
    throw new Error(`grid names a visual for band ${String(item.index)}`);
  }
  return (
    <ServiceDetailFigure
      visual={visual}
      style={placement(item)}
      {...(visual.kind === "compare"
        ? { compareSlot: compareSlide(visual) }
        : {})}
      {...(revealSlot === undefined ? {} : { revealSlot })}
    />
  );
}

/**
 * Renders the intro, then every section and visual on the two-column band grid.
 *
 * @param props - Copy, bands, and the reveal slot the template builds.
 */
export function ServiceDetailBody(props: ServiceDetailBodyProps): ReactElement {
  const items = buildServiceDetailGrid(props.bands);
  // The grid puts that visual first; on a phone the stylesheet lifts it above the intro.
  const visualLeads = props.bands.some(
    (band) => band.visual?.phoneAfterSectionIndex === BEFORE_INTRO,
  );
  return (
    <section className="section service-detail" aria-label="Service detail">
      <Container
        {...(visualLeads ? { className: "service-detail__lead" } : {})}
      >
        <ServiceDetailIntro {...props.intro} />
        {props.devNote !== undefined ? (
          <p className="service-detail__dev-note" role="note">
            {props.devNote}
          </p>
        ) : null}
        <div
          className="service-detail__bands"
          style={{ gridTemplateRows: serviceDetailGridRows(props.bands) }}
        >
          {items.map((item) => (
            <GridChild
              key={`${item.kind}-${String(item.index)}`}
              {...props}
              item={item}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
