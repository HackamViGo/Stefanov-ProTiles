/**
 * @file UI-LOGIC-DATA.md — price-list page layout.
 */

import type { ReactElement } from "react";
import { PriceCatalogSection } from "../organisms/pricing/PriceCatalogSection";
import { PriceListSiliconePanel } from "../organisms/pricing/PriceListSiliconePanel";
import { CtaBanner } from "../organisms/shared/CtaBanner";
import { PageHero } from "../organisms/shared/PageHero";

type PriceListBlock =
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
    };

/**
 * Arranges the price-list hero, note, catalog sections, and CTAs.
 */
export function PriceListPageTemplate(props: {
  hero: { eyebrow: string; title: string; lead: string };
  siliconeNote: string;
  tableHeaders: { code: string; description: string; labor: string };
  blocks: PriceListBlock[];
}): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <PriceListSiliconePanel note={props.siliconeNote} />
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
                <CtaBanner
                  key={`cta-${String(index)}`}
                  variant="panel"
                  title={block.title}
                  text={block.text}
                  buttonLabel={block.buttonLabel}
                  buttonHref={block.buttonHref}
                />
              ),
            )}
          </div>
        </div>
      </section>
    </>
  );
}
