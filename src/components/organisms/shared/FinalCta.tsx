/**
 * @file DESIGN-SYSTEM.md — a raised panel with a heading and two actions.
 */

import type { ReactElement } from "react";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";

/**
 * Renders the closing call to action.
 *
 * @param props - Label, title, sentence, and two actions.
 * @returns The call-to-action organism.
 */
export function FinalCta(props: {
  label: string;
  title: string;
  text: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}): ReactElement {
  return (
    <section className="section" id="kontakti-cta">
      <Container className="cta-panel">
        <div>
          <span className="eyebrow">{props.label}</span>
          <h2>{props.title}</h2>
          <p>{props.text}</p>
        </div>
        <div className="cta-panel__actions">
          <Button href={props.primaryHref} isCta>
            {props.primaryLabel}
          </Button>
          <Button href={props.secondaryHref} variant="secondary">
            {props.secondaryLabel}
          </Button>
        </div>
      </Container>
    </section>
  );
}
