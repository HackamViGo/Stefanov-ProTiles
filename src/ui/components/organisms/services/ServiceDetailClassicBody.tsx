/**
 * @file classic single-column service detail layout.
 */

import type { ReactElement } from "react";
import type { ServiceDetailPageViewModel } from "@/contracts/services/serviceDetailPage";
import { Container } from "../../atoms/Container";
import {
  ServiceDetailCta,
  ServiceDetailIntro,
  ServiceSection,
} from "../../molecules/services/ServiceDetailBlocks";
import { ServiceStoryVisual } from "../../molecules/services/ServiceStoryVisual";

type ServiceDetailBodyProps = Omit<
  ServiceDetailPageViewModel,
  "slug" | "chrome"
>;

/**
 * Renders copy with one sticky story photo.
 *
 * @param props - Detail sections and story image.
 */
export function ServiceDetailClassicBody(
  props: ServiceDetailBodyProps,
): ReactElement {
  const { intro, sections, cta, storyImageSrc, storyImageAlt } = props;
  const hasStoryImage =
    storyImageSrc !== undefined && storyImageAlt !== undefined;
  const layoutClass = hasStoryImage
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
          {hasStoryImage ? (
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
