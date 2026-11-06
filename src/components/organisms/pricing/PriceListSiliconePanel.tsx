/**
 * @file silicone note panel for the price-list page.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import { Panel } from "../../atoms/Panel";

/**
 * Renders the silicone note above the catalog table.
 *
 * @param props - Silicone note copy from Logic.
 */
export function PriceListSiliconePanel(props: {
  note: string;
}): ReactElement {
  return (
    <section className="section">
      <Container>
        <Panel>{props.note}</Panel>
      </Container>
    </section>
  );
}
