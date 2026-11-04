/**
 * @file UI-LOGIC-DATA.md — price-list page layout.
 */

import type { ReactElement } from "react";
import { Container } from "../atoms/Container";
import { Panel } from "../atoms/Panel";
import { PriceCatalogSection } from "../organisms/pricing/PriceCatalogSection";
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
 *
 * @param props - View model from Logic.
 * @returns The price-list page template.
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
      <section className="section">
        <Container>
          <Panel>{props.siliconeNote}</Panel>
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
        </Container>
      </section>
    </>
  );
}
