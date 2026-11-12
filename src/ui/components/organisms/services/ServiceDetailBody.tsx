/**
 * @file long-form service detail column (intro, sections, photo, CTA).
 */

import Image from "next/image";
import type { ReactElement } from "react";
import type { ServiceDetailPageViewModel } from "@/contracts/services/serviceDetailPage";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";

function ServiceSection(
  props: ServiceDetailPageViewModel["sections"][number],
): ReactElement {
  return (
    <div className="about-us-story__block">
      <h2>{props.title}</h2>
      {props.paragraphs?.map((paragraph) => (
        <p key={paragraph.slice(0, 32)}>{paragraph}</p>
      ))}
      {props.bullets !== undefined && props.bullets.length > 0 ? (
        <ul className="service-detail__bullets">
          {props.bullets.map((item) => (
            <li key={item.slice(0, 32)}>{item}</li>
          ))}
        </ul>
      ) : null}
      {props.subsections?.map((sub) => (
        <div key={sub.title} className="service-detail__subsection">
          <h3>{sub.title}</h3>
          {sub.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Renders service detail copy beside the story photo.
 *
 * @param props - Detail view model from Logic.
 */
export function ServiceDetailBody(
  props: Omit<ServiceDetailPageViewModel, "slug" | "chrome">,
): ReactElement {
  const { intro, sections, cta, storyImageSrc, storyImageAlt } = props;
  return (
    <section
      className="section about-us-story service-detail"
      aria-label="Service detail"
    >
      <Container className="about-us-story__inner">
        <div className="about-us-story__layout">
          <div className="about-us-story__copy">
            <div className="about-us-story__block about-us-story__block--intro">
              {intro.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
            {sections.map((section) => (
              <ServiceSection key={section.title} {...section} />
            ))}
            <div className="service-detail__cta">
              <h2>{cta.heading}</h2>
              <p>{cta.body}</p>
              <div className="service-detail__cta-actions">
                <Button href={cta.calculatorHref} isCta>
                  {cta.calculatorLabel}
                </Button>
                {cta.contactsHref !== undefined &&
                cta.contactsLabel !== undefined ? (
                  <Button href={cta.contactsHref} variant="secondary">
                    {cta.contactsLabel}
                  </Button>
                ) : null}
                {cta.projectsHref !== undefined &&
                cta.projectsLabel !== undefined ? (
                  <Button href={cta.projectsHref} variant="text">
                    {cta.projectsLabel}
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
          <figure className="about-us-story__figure">
            <Image
              className="about-us-story__photo"
              src={storyImageSrc}
              alt={storyImageAlt}
              width={720}
              height={960}
            />
          </figure>
        </div>
      </Container>
    </section>
  );
}
