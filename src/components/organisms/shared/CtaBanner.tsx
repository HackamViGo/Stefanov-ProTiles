/**
 * @file shared call-to-action banner for page sections.
 */

import type { ReactElement } from "react";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";

/**
 * Renders a section CTA with primary and secondary actions.
 *
 * @param props - Banner copy, optional anchor id, and primary and secondary action links.
 */
export function CtaBanner(props: {
  variant: "section";
  id?: string;
  label: string;
  title: string;
  text: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}): ReactElement {
  return (
    <section className="section" id={props.id}>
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
