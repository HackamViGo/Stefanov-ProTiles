/**
 * @file UI-LOGIC-DATA.md — price-list page layout.
 */

import type { ReactElement } from "react";
import { PageHero } from "../organisms/shared/PageHero";
import { PriceListPageBody } from "../organisms/shared/PriceListPageBody";

/**
 * Arranges the price-list hero and catalog body.
 *
 * @param props - View model from Logic.
 * @returns The price-list page template.
 */
export function PriceListPageTemplate(props: {
  hero: { eyebrow: string; title: string; lead: string };
  siliconeNote: string;
  blocks: Parameters<typeof PriceListPageBody>[0]["blocks"];
}): ReactElement {
  return (
    <>
      <PageHero eyebrow={props.hero.eyebrow} title={props.hero.title}>
        {props.hero.lead}
      </PageHero>
      <PriceListPageBody
        siliconeNote={props.siliconeNote}
        blocks={props.blocks}
      />
    </>
  );
}
