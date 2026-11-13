/**
 * @file zigzag service detail bands (interior layout).
 */

import type { ReactElement } from "react";
import type { ServiceDetailPageViewModel } from "@/contracts/services/serviceDetailPage";
import { Container } from "../../atoms/Container";
import {
  ServiceDetailCta,
  ServiceDetailCtaHeading,
  ServiceDetailIntro,
  ServiceSection,
} from "../../molecules/services/ServiceDetailBlocks";
import { ServiceStoryVisual } from "../../molecules/services/ServiceStoryVisual";

type ServiceDetailBodyProps = Omit<
  ServiceDetailPageViewModel,
  "slug" | "chrome"
>;

/**
 * Renders two alternating text/image bands.
 *
 * @param props - Detail sections and zigzag manifest.
 * @throws {Error} When `zigzag` is missing.
 */
export function ServiceDetailZigzagBody(
  props: ServiceDetailBodyProps,
): ReactElement {
  const { intro, sections, cta, storyImageSrc, storyImageAlt, zigzag } = props;
  if (zigzag === undefined) {
    throw new Error("ServiceDetailZigzagBody requires zigzag layout");
  }
  if (storyImageSrc === undefined || storyImageAlt === undefined) {
    throw new Error("ServiceDetailZigzagBody requires story images");
  }
  const split = zigzag.splitAfterSectionIndex;
  const firstSections = sections.slice(0, split + 1);
  const secondSections = sections.slice(split + 1);
  const secondBandClass =
    zigzag.wideSecondBandImage === true
      ? "service-detail__band service-detail__band--image-text service-detail__band--image-dominant"
      : "service-detail__band service-detail__band--image-text";

  return (
    <section
      className="section about-us-story service-detail service-detail--zigzag"
      aria-label="Service detail"
    >
      <Container className="about-us-story__inner">
        <div className="service-detail__band service-detail__band--text-image">
          <div className="about-us-story__copy">
            <ServiceDetailIntro paragraphs={intro.paragraphs} />
            {firstSections.map((section) => (
              <ServiceSection key={section.title} {...section} />
            ))}
          </div>
          <ServiceStoryVisual
            storyImageSrc={storyImageSrc}
            storyImageAlt={storyImageAlt}
            {...(zigzag.firstBandStackedImageSrc !== undefined &&
            zigzag.firstBandStackedImageAlt !== undefined
              ? {
                  stackedStoryImageSrc: zigzag.firstBandStackedImageSrc,
                  stackedStoryImageAlt: zigzag.firstBandStackedImageAlt,
                }
              : {})}
          />
        </div>
        <div className={secondBandClass}>
          <ServiceStoryVisual
            storyImageSrc={zigzag.secondStoryImageSrc}
            storyImageAlt={zigzag.secondStoryImageAlt}
          />
          <div className="about-us-story__copy">
            {secondSections.map((section) => (
              <ServiceSection key={section.title} {...section} />
            ))}
          </div>
        </div>
        <ServiceDetailCtaHeading heading={cta.heading} />
        <div className="service-detail__cta-band">
          <ServiceDetailCta {...cta} showHeading={false} />
        </div>
      </Container>
    </section>
  );
}
