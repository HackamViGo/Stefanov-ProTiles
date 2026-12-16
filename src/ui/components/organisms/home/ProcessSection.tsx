/**
 * @file inverse band with text, a photo, and the steps.
 */

import Image from "next/image";
import type { ReactElement } from "react";
import type { ProcessStepIcon } from "@/contracts/home/homePage";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";

/**
 * Renders the process section.
 *
 * @param props - Heading, sentence, photo, steps, and optional CTA.
 * @returns Step-by-step process block with photo and optional CTA.
 */
export function ProcessSection(props: {
  id: string;
  label: string;
  title: string;
  text: string;
  photoSrc: string;
  photoAlt: string;
  steps: {
    number: string;
    label: string;
    icon: ProcessStepIcon;
    title: string;
    text: string;
  }[];
  moreHref?: string;
  moreLabel?: string;
}): ReactElement {
  return (
    <section className="section section--dark" id={props.id}>
      <Container className="feature-grid">
        <div>
          <span className="eyebrow eyebrow--light">{props.label}</span>
          <h2>{props.title}</h2>
          <p>{props.text}</p>
          {props.moreHref !== undefined && props.moreLabel !== undefined ? (
            <Button href={props.moreHref}>{props.moreLabel}</Button>
          ) : null}
          <div className="feature-grid__media">
            <Image
              src={props.photoSrc}
              alt={props.photoAlt}
              className="feature-grid__image"
              fill
              sizes="(min-width: 64rem) 50vw, 100vw"
            />
          </div>
        </div>
        <div className="steps-wrap">
          <svg
            className="steps__path"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M 50 2 C 90 20, 10 34, 50 50 S 90 80, 50 98" />
          </svg>
          <ol className="steps">
            {props.steps.map((step) => (
              <li key={step.number}>
                <span
                  className={`site-icon site-icon--${step.icon} steps__icon`}
                  aria-hidden="true"
                />
                <span className="steps__label">{step.label}</span>
                <strong>{step.title}</strong>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
