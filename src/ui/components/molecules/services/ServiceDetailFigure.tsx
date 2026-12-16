/**
 * @file one band visual on a service detail page: photo, compare slider or reveal.
 */

import type { CSSProperties, ReactElement, ReactNode } from "react";
import type { ServiceDetailVisual } from "@/contracts/services/serviceDetailBands";
import { MediaImage } from "../../atoms/MediaImage";

const IMAGE_LONG_SIDE = 1600;
const IMAGE_SHORT_SIDE = 900;

type ImageVisual = Extract<ServiceDetailVisual, { kind: "image" }>;

function ImageFigure(props: {
  visual: ImageVisual;
  style: CSSProperties;
}): ReactElement {
  const { visual, style } = props;
  const portrait = visual.shape === "portrait";
  return (
    <figure
      className="service-detail__figure"
      data-kind="image"
      data-shape={visual.shape}
      style={style}
    >
      <MediaImage
        src={visual.src}
        alt={visual.alt}
        width={portrait ? IMAGE_SHORT_SIDE : IMAGE_LONG_SIDE}
        height={portrait ? IMAGE_LONG_SIDE : IMAGE_SHORT_SIDE}
        tier="near-fold"
        {...(visual.focusX === undefined
          ? {}
          : {
              style: {
                objectFit: "cover",
                aspectRatio: `${String(portrait ? IMAGE_SHORT_SIDE : IMAGE_LONG_SIDE)} / ${String(portrait ? IMAGE_LONG_SIDE : IMAGE_SHORT_SIDE)}`,
                objectPosition: `${String(visual.focusX)}% 50%`,
              },
            })}
      />
    </figure>
  );
}

/**
 * One band visual, placed by the inline grid style the body passes in.
 *
 * @param props - The visual, its grid placement, and the slides the organisms built.
 * @throws {Error} When a compare or reveal visual arrives without its slot.
 */
export function ServiceDetailFigure(props: {
  visual: ServiceDetailVisual;
  style: CSSProperties;
  /** The before/after slide, built by the body; a molecule imports no molecule. */
  compareSlot?: ReactNode;
  /** The reveal organism, built by the template; a molecule imports no organism. */
  revealSlot?: ReactNode;
}): ReactElement {
  const { visual, style, revealSlot, compareSlot } = props;
  if (visual.kind === "compare") {
    if (compareSlot === undefined) {
      throw new Error("a compare visual needs a compareSlot from the organism");
    }
    return (
      <figure
        className="service-detail__figure"
        data-kind="compare"
        style={style}
      >
        {compareSlot}
      </figure>
    );
  }
  if (visual.kind === "image") {
    return <ImageFigure visual={visual} style={style} />;
  }
  if (revealSlot === undefined) {
    throw new Error("a reveal visual needs a revealSlot from the template");
  }
  return (
    <div className="service-detail__reveal" style={style}>
      {revealSlot}
    </div>
  );
}
