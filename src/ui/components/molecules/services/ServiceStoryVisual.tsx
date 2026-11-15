/**
 * @file single-photo story column for service detail pages.
 */

import type { ReactElement } from "react";
import { MediaImage } from "../../atoms/MediaImage";

type ServiceStoryVisualProps = {
  storyImageSrc: string;
  storyImageAlt: string;
  stackedStoryImageSrc?: string;
  stackedStoryImageAlt?: string;
};

/**
 * Story column visual for service detail pages.
 *
 * @param props - Story image URL, alt text, and optional stacked photo.
 */
export function ServiceStoryVisual(
  props: ServiceStoryVisualProps,
): ReactElement {
  const stacked =
    props.stackedStoryImageSrc !== undefined &&
    props.stackedStoryImageAlt !== undefined
      ? {
          src: props.stackedStoryImageSrc,
          alt: props.stackedStoryImageAlt,
        }
      : undefined;
  const figureClass =
    stacked !== undefined
      ? "about-us-story__figure about-us-story__figure--stacked"
      : "about-us-story__figure";

  return (
    <figure className={figureClass}>
      <MediaImage
        className="about-us-story__photo"
        src={props.storyImageSrc}
        alt={props.storyImageAlt}
        width={720}
        height={960}
        tier="near-fold"
      />
      {stacked !== undefined ? (
        <MediaImage
          className="about-us-story__photo about-us-story__photo--stacked"
          src={stacked.src}
          alt={stacked.alt}
          width={720}
          height={960}
          tier="lazy"
        />
      ) : null}
    </figure>
  );
}
