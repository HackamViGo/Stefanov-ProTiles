/**
 * @file inverse band with text, a photo, and the steps.
 */

import Image from "next/image";
import type { ReactElement } from "react";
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
  steps: { number: string; title: string; text: string }[];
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
        <ol className="steps">
          {props.steps.map((step) => (
            <li key={step.number}>
              <strong>{step.title}</strong>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
