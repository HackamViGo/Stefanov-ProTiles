/**
 * @file full-bleed photo, gold italic, two actions, and a chip.
 */

import Image from "next/image";
import type { ReactElement } from "react";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";

/**
 * Renders the home hero.
 *
 * @param props - Label, title, sentence, actions, chip, and photo.
 * @returns Home hero with headline, actions, and project photo.
 */
export function Hero(props: {
  id: string;
  label: string;
  titleLead: string;
  titleSecond: string;
  titleItalic: string;
  text: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  chip: string;
  photoSrc: string;
  photoAlt: string;
}): ReactElement {
  const primaryAction = {
    href: props.primaryHref,
    label: props.primaryLabel,
  };
  const secondaryAction = {
    href: props.secondaryHref,
    label: props.secondaryLabel,
  };

  return (
    <section className="hero" id={props.id}>
      <div className="hero__media">
        <Image
          src={props.photoSrc}
          alt={props.photoAlt}
          className="hero__image"
          fill
          sizes="100vw"
          preload
        />
        <div className="hero__scrim" />
      </div>
      <Container className="hero-content">
        <span className="eyebrow eyebrow--light">{props.label}</span>
        <h1>
          {props.titleLead}
          <br />
          {props.titleSecond} <em>{props.titleItalic}</em>
        </h1>
        <p>{props.text}</p>
        <div className="hero-actions button-row">
          <Button href={primaryAction.href} isCta>
            {primaryAction.label}
          </Button>
          <Button href={secondaryAction.href} variant="secondary">
            {secondaryAction.label}
          </Button>
        </div>
      </Container>
      <span className="hero-side-note">{props.chip}</span>
    </section>
  );
}
