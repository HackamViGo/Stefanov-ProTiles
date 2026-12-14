/**
 * @file shared blocks for service detail story copy.
 */

import type { ReactElement, ReactNode } from "react";
import type { ServiceDetailPageViewModel } from "@/contracts/services/serviceDetailPage";
import { Button } from "../../atoms/Button";

/** Bolds the text before the first colon; a bullet without one stays plain. */
function labelledBullet(item: string): ReactNode {
  const colon = item.indexOf(":");
  if (colon === -1) return item;
  return (
    <>
      <strong>{item.slice(0, colon)}</strong>
      {item.slice(colon)}
    </>
  );
}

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
            <li key={item.slice(0, 32)}>
              {props.boldLabels === true ? labelledBullet(item) : item}
            </li>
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
 * Closing question and actions, the same under every service story.
 *
 * @param props - CTA block.
 */
export function ServiceDetailEnding(
  props: ServiceDetailPageViewModel["cta"],
): ReactElement {
  return (
    <>
      <p className="service-detail__mid-prompt" role="doc-subtitle">
        {props.heading}
      </p>
      <div className="service-detail__cta-band">
        <ServiceDetailCta {...props} />
      </div>
    </>
  );
}

/**
 * Calculator and optional secondary links under the closing question.
 *
 * @param props - CTA block.
 */
function ServiceDetailCta(
  props: ServiceDetailPageViewModel["cta"],
): ReactElement {
  if (props.note !== undefined) {
    return (
      <div className="service-detail__cta">
        <p>{props.note}</p>
      </div>
    );
  }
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

  return (
    <div className="service-detail__cta">
      {actions}
      <p>{props.body}</p>
    </div>
  );
}
