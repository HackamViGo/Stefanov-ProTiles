/**
 * @file layout for the global not-found page.
 */

import type { ReactElement } from "react";
import type { NotFoundPageViewModel } from "@/contracts/site/notFoundPage";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";
import { EmptyState } from "../../molecules/EmptyState";

/**
 * Arranges the not-found message and home link.
 *
 * @param props - Not-found copy from Data.
 */
export function NotFoundTemplate(props: NotFoundPageViewModel): ReactElement {
  return (
    <section className="section" aria-labelledby="not-found-heading">
      <Container>
        <h1 id="not-found-heading">{props.title}</h1>
        <EmptyState>
          <p>{props.message}</p>
          <p>
            <Button href={props.homeHref}>{props.homeLabel}</Button>
          </p>
        </EmptyState>
      </Container>
    </section>
  );
}
