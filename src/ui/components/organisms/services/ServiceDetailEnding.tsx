/**
 * @file closing question, three actions and a line under them, the same on every service page.
 */

import type { ReactElement } from "react";
import type {
  ServiceDetailActions,
  ServiceDetailCta,
} from "@/contracts/services/serviceDetailPage";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";
import { ContactButton } from "../../molecules/ContactButton";

/**
 * Renders the gold question, the calculator, inspection and call buttons, then the body line.
 *
 * @param props - The closing copy and the shared actions; the call button shows only when `actions.call` is set.
 */
export function ServiceDetailEnding(props: {
  cta: ServiceDetailCta;
  actions: ServiceDetailActions;
}): ReactElement {
  const { cta, actions } = props;
  return (
    <section className="section service-detail__ending">
      <Container>
        <div className="service-detail__ending-lead">
          <p className="service-detail__ending-prompt" role="doc-subtitle">
            {cta.heading}
          </p>
          <div className="service-detail__ending-actions">
            <Button href={cta.calculatorHref} isCta>
              {actions.calculatorLabel}
            </Button>
            <Button href={actions.inspectionHref} variant="secondary">
              {actions.inspectionLabel}
            </Button>
            {actions.call !== null ? (
              <>
                <ContactButton
                  kind="call"
                  phone={actions.call.phone}
                  label={actions.call.maskedLabel}
                  accessibleLabel={`${actions.call.label}, ${actions.call.maskedLabel}`}
                  className="service-detail__ending-call service-detail__ending-call--pill"
                />
                <ContactButton
                  kind="call"
                  phone={actions.call.phone}
                  label={actions.call.label}
                  iconOnly
                  className="service-detail__ending-call service-detail__ending-call--icon"
                />
              </>
            ) : null}
          </div>
        </div>
        <p className="service-detail__ending-body">{cta.body}</p>
      </Container>
    </section>
  );
}
