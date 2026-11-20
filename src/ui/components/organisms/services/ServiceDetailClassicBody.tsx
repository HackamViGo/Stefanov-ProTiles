/**
 * @file classic single-column service detail layout.
 */

import type { ReactElement, ReactNode } from "react";
import type { ServiceDetailPageViewModel } from "@/contracts/services/serviceDetailPage";
import { Container } from "../../atoms/Container";
import { MediaImage } from "../../atoms/MediaImage";
import { BeforeAfterSlide } from "../../molecules/BeforeAfterSlide";
import {
  ServiceDetailCta,
  ServiceDetailIntro,
  ServiceSection,
} from "../../molecules/services/ServiceDetailBlocks";
import { ServiceStoryVisual } from "../../molecules/services/ServiceStoryVisual";

const STORY_COMPARE_WIDTH = 512;
const STORY_COMPARE_HEIGHT = 683;

type ServiceDetailBodyProps = Omit<
  ServiceDetailPageViewModel,
  "slug" | "chrome" | "stairsReveal"
> & {
  /** Optional right-column visual from the page template (stairs reveal). */
  asideVisual?: ReactNode;
};

/**
 * Renders copy with one sticky story photo or before/after box.
 *
 * @param props - Detail sections and story visual.
 */
export function ServiceDetailClassicBody(
  props: ServiceDetailBodyProps,
): ReactElement {
  const {
    intro,
    sections,
    cta,
    storyImageSrc,
    storyImageAlt,
    storyCompare,
    asideVisual,
  } = props;
  const hasStoryImage =
    storyImageSrc !== undefined && storyImageAlt !== undefined;
  const hasStoryColumn =
    hasStoryImage || storyCompare !== undefined || asideVisual !== undefined;
  const layoutClass = hasStoryColumn
    ? "about-us-story__layout"
    : "about-us-story__layout about-us-story__layout--text-only";
  return (
    <section
      className="section about-us-story service-detail"
      aria-label="Service detail"
    >
      <Container className="about-us-story__inner">
        <div className={layoutClass}>
          <div className="about-us-story__copy">
            <ServiceDetailIntro paragraphs={intro.paragraphs} />
            {sections.map((section) => (
              <ServiceSection key={section.title} {...section} />
            ))}
            <ServiceDetailCta {...cta} />
          </div>
          {storyCompare !== undefined ? (
            <figure className="about-us-story__figure about-us-story__figure--compare">
              <BeforeAfterSlide
                sliderLabel={storyCompare.sliderLabel}
                before={
                  <MediaImage
                    className="about-us-story__photo"
                    src={storyCompare.beforeSrc}
                    alt={storyCompare.beforeAlt}
                    width={STORY_COMPARE_WIDTH}
                    height={STORY_COMPARE_HEIGHT}
                    tier="critical"
                  />
                }
                after={
                  <MediaImage
                    className="about-us-story__photo"
                    src={storyCompare.afterSrc}
                    alt={storyCompare.afterAlt}
                    width={STORY_COMPARE_WIDTH}
                    height={STORY_COMPARE_HEIGHT}
                    tier="critical"
                  />
                }
              />
            </figure>
          ) : null}
          {asideVisual !== undefined ? (
            <div className="service-detail__stairs-visual">
              {asideVisual}
              {hasStoryImage ? (
                <ServiceStoryVisual
                  storyImageSrc={storyImageSrc}
                  storyImageAlt={storyImageAlt}
                />
              ) : null}
            </div>
          ) : null}
          {asideVisual === undefined && hasStoryImage ? (
            <ServiceStoryVisual
              storyImageSrc={storyImageSrc}
              storyImageAlt={storyImageAlt}
            />
          ) : null}
        </div>
      </Container>
    </section>
  );
}
