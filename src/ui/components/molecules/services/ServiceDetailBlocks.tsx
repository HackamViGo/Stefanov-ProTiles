/**
 * @file shared blocks for service detail story copy.
 */

import type { ReactElement } from "react";
import type { ServiceDetailPageViewModel } from "@/contracts/services/serviceDetailPage";
import { Button } from "../../atoms/Button";

/**
 * One editorial section (paragraphs, bullets, subsections).
 *
 * @param props - Section content from Logic.
 */
export function ServiceSection(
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
 * Lead paragraphs above the first section heading.
 *
 * @param props - Intro paragraph list.
 */
export function ServiceDetailIntro(props: {
  paragraphs: string[];
}): ReactElement {
  return (
    <div className="about-us-story__block about-us-story__block--intro">
      {props.paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 32)}>{paragraph}</p>
      ))}
    </div>
  );
}

/**
 * Centred mid-page CTA prompt between story bands and actions.
 *
 * @param props - CTA heading copy.
 */
export function ServiceDetailCtaHeading(props: {
  heading: string;
}): ReactElement {
  return (
    <p className="service-detail__mid-prompt" role="doc-subtitle">
      {props.heading}
    </p>
  );
}

/**
 * Calculator and optional secondary links at the end of the story.
 *
 * @param props - CTA block and optional heading visibility.
 */
export function ServiceDetailCta(
  props: ServiceDetailPageViewModel["cta"] & { showHeading?: boolean },
): ReactElement {
  const showHeading = props.showHeading ?? true;
  const actions = (
    <div className="service-detail__cta-actions">
      <div className="button-row">
        <Button href={props.calculatorHref} isCta>
          {props.calculatorLabel}
        </Button>
        {props.contactsHref !== undefined &&
        props.contactsLabel !== undefined ? (
          <Button href={props.contactsHref} variant="secondary">
            {props.contactsLabel}
          </Button>
        ) : null}
      </div>
      {props.projectsHref !== undefined && props.projectsLabel !== undefined ? (
        <Button href={props.projectsHref} variant="text">
          {props.projectsLabel}
        </Button>
      ) : null}
    </div>
  );
  const body = <p>{props.body}</p>;

  return (
    <div className="service-detail__cta">
      {showHeading ? <h2>{props.heading}</h2> : null}
      {showHeading ? (
        <>
          {body}
          {actions}
        </>
      ) : (
        <>
          {actions}
          {body}
        </>
      )}
    </div>
  );
}
