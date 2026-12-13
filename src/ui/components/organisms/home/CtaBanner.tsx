/**
 * @file shared call-to-action banner for page sections.
 */

import type { ReactElement } from "react";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";

type DualCtaProps = {
  className: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

/**
 * Builds the primary and secondary CTA button pair.
 *
 * @param actions - Wrapper class and primary/secondary labels and hrefs.
 * @returns Button pair for section CTA actions.
 */
function renderDualCtaButtons(actions: DualCtaProps): ReactElement {
  return (
    <div className={actions.className}>
      <Button href={actions.primaryHref} isCta>
        {actions.primaryLabel}
      </Button>
      <Button href={actions.secondaryHref} variant="secondary">
        {actions.secondaryLabel}
      </Button>
    </div>
  );
}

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
  titleItalic: string;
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
          <h2>
            {props.title} <em>{props.titleItalic}</em>
          </h2>
        </div>
        {renderDualCtaButtons({
          className: "cta-panel__actions",
          primaryHref: props.primaryHref,
          primaryLabel: props.primaryLabel,
          secondaryHref: props.secondaryHref,
          secondaryLabel: props.secondaryLabel,
        })}
      </Container>
    </section>
  );
}
