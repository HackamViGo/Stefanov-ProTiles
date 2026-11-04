/**
 * @file UI-LOGIC-DATA.md — price-list page catalog body.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import { NotePanel } from "../../molecules/NotePanel";
import { PriceCatalogSection } from "../../molecules/PriceCatalogSection";
import { PriceListCta } from "../../molecules/PriceListCta";

/**
 * Renders the silicone note and catalog blocks.
 *
 * @param props - Note and ordered catalog blocks from Logic.
 * @returns The price-list body organism.
 */
export function PriceListPageBody(props: {
  siliconeNote: string;
  blocks: (
    | {
        kind: "section";
        section: {
          id: string;
          labelBg: string;
          items: { code: string; titleBg: string; priceLabel: string }[];
        };
      }
    | {
        kind: "calculatorCta";
        title: string;
        text: string;
        buttonLabel: string;
        buttonHref: string;
      }
  )[];
}): ReactElement {
  return (
    <section className="section">
      <Container>
        <NotePanel>{props.siliconeNote}</NotePanel>
        <div className="price-catalog">
          {props.blocks.map((block, index) =>
            block.kind === "section" ? (
              <PriceCatalogSection
                key={block.section.id}
                id={block.section.id}
                labelBg={block.section.labelBg}
                items={block.section.items}
              />
            ) : (
              <PriceListCta
                key={`cta-${String(index)}`}
                title={block.title}
                text={block.text}
                buttonLabel={block.buttonLabel}
                buttonHref={block.buttonHref}
              />
            ),
          )}
        </div>
      </Container>
    </section>
  );
}
