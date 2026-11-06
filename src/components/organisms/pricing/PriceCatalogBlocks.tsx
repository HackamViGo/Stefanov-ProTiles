/**
 * @file price-list catalog sections and interleaved CTAs.
 */

import type { ReactElement } from "react";
import type { PriceListBlockView } from "../../../contracts/pricingPage";
import { Button } from "../../atoms/Button";
import { PriceCatalogSection } from "../../molecules/PriceCatalogSection";

/**
 * Renders ordered catalog sections and calculator CTA panels.
 *
 * @param props - Table column headers and ordered catalog blocks from Logic.
 */
export function PriceCatalogBlocks(props: {
  tableHeaders: { code: string; description: string; labor: string };
  blocks: PriceListBlockView[];
}): ReactElement {
  return (
    <section className="section">
      <div className="container">
        <div className="price-catalog">
          {props.blocks.map((block, index) =>
            block.kind === "section" ? (
              <PriceCatalogSection
                key={block.section.id}
                id={block.section.id}
                labelBg={block.section.labelBg}
                headers={props.tableHeaders}
                items={block.section.items}
              />
            ) : (
              <div
                key={`cta-${String(index)}`}
                className="cta-panel price-catalog-cta"
              >
                <div>
                  <h2>{block.title}</h2>
                  <p>{block.text}</p>
                </div>
                <Button href={block.buttonHref} variant="primary" isCta>
                  {block.buttonLabel}
                </Button>
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
