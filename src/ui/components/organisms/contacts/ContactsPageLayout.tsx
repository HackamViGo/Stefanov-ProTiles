/**
 * @file contacts layout: the form, with the hand-off board beside it (K2-1, K4-4).
 */

import type { ReactElement, ReactNode } from "react";
import { Container } from "../../atoms/Container";

/** The contact form slot, plus an optional hand-off board slot. */
export type ContactsPageLayoutProps = {
  /** Contact form node supplied by the template. */
  form: ReactNode;
  /** Optional hand-off summary: right of the form on desktop, above it on mobile (K4-4). */
  handoffBoard?: ReactNode;
  /** Set after client hand-off storage read (K4-1). */
  handoffHydration?: "none" | "loaded";
};

/**
 * Renders the form slot and, with a hand-off, the board slot after it in DOM
 * order. CSS puts the board above the form on mobile and to its right on desktop.
 *
 * @param props - Form slot, optional board slot and hydration state.
 */
export function ContactsPageLayout(
  props: ContactsPageLayoutProps,
): ReactElement {
  const hasBoard = props.handoffBoard !== undefined;
  const handoffState =
    props.handoffHydration !== undefined ? props.handoffHydration : undefined;

  return (
    <section
      className="section"
      {...(handoffState !== undefined
        ? { "data-handoff-state": handoffState }
        : {})}
    >
      <Container>
        <div
          className={
            hasBoard
              ? "contact-layout contact-layout--handoff"
              : "contact-layout contact-layout--form-only"
          }
        >
          <div className="contact-layout__form">{props.form}</div>
          {hasBoard ? (
            <div className="contact-layout__board">{props.handoffBoard}</div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
