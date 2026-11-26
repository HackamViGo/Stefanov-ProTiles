/**
 * @file price-list catalog sections.
 */

import type { ReactElement } from "react";
import type { PriceListBlockView } from "@/contracts/price-list/priceListPage";
import { PriceCatalogSection } from "../../molecules/PriceCatalogSection";

/**
 * Renders ordered catalog sections.
 *
 * @param props - Table column headers, catalog blocks, and bathroom silicone footnote.
 */
export function PriceCatalogBlocks(props: {
  tableHeaders: { code: string; description: string; labor: string };
  blocks: PriceListBlockView[];
  siliconeNote: string;
}): ReactElement {
  return (
    <section className="section">
      <div className="container">
        <div className="price-catalog">
          {props.blocks.map((block) => (
            <PriceCatalogSection
              key={block.section.id}
              id={block.section.id}
              labelBg={block.section.labelBg}
              headers={props.tableHeaders}
              items={block.section.items}
              {...(block.section.id === "bathroom"
                ? { footnote: props.siliconeNote }
                : {})}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
