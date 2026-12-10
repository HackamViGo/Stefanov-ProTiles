/**
 * @file PriceListCatalog render tests (P5-2).
 */

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { PriceListSectionViewModel } from "@/contracts/price-list/priceListPage";
import { PriceListCatalog } from "@/ui/components/organisms/price-list/PriceListCatalog";
import { priceListPageCopyFixture } from "../../helpers/pricingFixtures";

const sections: PriceListSectionViewModel[] = [
  {
    sectionId: "bathroom",
    title: "Пакети за баня",
    rows: [
      {
        titleBg: "Оглед",
        price: {
          mode: "badge",
          variant: "inspection",
          label: "след оглед",
        },
      },
      {
        titleBg: "Малка баня",
        price: { mode: "amount", text: "от 1250 €" },
      },
      {
        titleBg: "Фугиране",
        price: {
          mode: "catalogLabel",
          variant: "included",
          label: "включено в пакета",
          text: "включено в цената",
        },
      },
    ],
  },
];

function priceModeCellTexts(html: string, mode: string): string[] {
  const texts: string[] = [];
  const needle = `data-price-mode="${mode}"`;
  let cursor = 0;
  while (cursor < html.length) {
    const attrAt = html.indexOf(needle, cursor);
    if (attrAt === -1) {
      break;
    }
    const openStart = html.lastIndexOf("<span", attrAt);
    const openEnd = html.indexOf(">", attrAt);
    if (openStart === -1 || openEnd === -1) {
      break;
    }
    let depth = 1;
    let scan = openEnd + 1;
    let closeAt = -1;
    while (scan < html.length && depth > 0) {
      const nextOpen = html.indexOf("<span", scan);
      const nextClose = html.indexOf("</span>", scan);
      if (nextClose === -1) {
        break;
      }
      if (nextOpen !== -1 && nextOpen < nextClose) {
        depth += 1;
        scan = nextOpen + 5;
        continue;
      }
      depth -= 1;
      if (depth === 0) {
        closeAt = nextClose;
        break;
      }
      scan = nextClose + 7;
    }
    if (closeAt === -1) {
      break;
    }
    texts.push(html.slice(openEnd + 1, closeAt));
    cursor = closeAt + "</span>".length;
  }
  return texts;
}

describe("PriceListCatalog", () => {
  // spec: P5-2
  it("renders badges without euro amounts and from_price with от", () => {
    const tableHeaders = priceListPageCopyFixture.tableHeaders;
    const html = renderToStaticMarkup(
      createElement(PriceListCatalog, {
        sections,
        siliconeNote: priceListPageCopyFixture.siliconeNote,
        tableHeaders,
      }),
    );

    expect(html).toContain(tableHeaders.description);
    expect(html).toContain(tableHeaders.labor);

    const badgeCells = priceModeCellTexts(html, "badge");
    expect(badgeCells.length).toBeGreaterThan(0);
    for (const cell of badgeCells) {
      expect(cell).not.toMatch(/\d/u);
    }

    const catalogLabelCells = priceModeCellTexts(html, "catalogLabel");
    expect(catalogLabelCells).toHaveLength(1);
    for (const cell of catalogLabelCells) {
      expect(cell).not.toMatch(/\d/u);
      expect(cell).toContain("включено в цената");
    }

    const amountCells = priceModeCellTexts(html, "amount");
    expect(amountCells).toHaveLength(1);
    expect(amountCells[0]).toMatch(/от \d/u);
  });
});
