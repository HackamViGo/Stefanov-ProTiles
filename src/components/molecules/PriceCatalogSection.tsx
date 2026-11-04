/**
 * @file DESIGN-SYSTEM.md — one public section of the price catalog.
 */

import type { ReactElement } from "react";

/**
 * Renders a priced section table.
 *
 * @param props - Section id, label, and rows.
 * @returns The catalog section organism.
 */
export function PriceCatalogSection(props: {
  id: string;
  labelBg: string;
  items: { code: string; titleBg: string; priceLabel: string }[];
}): ReactElement {
  return (
    <section
      className="price-catalog-section"
      aria-labelledby={`price-section-${props.id}`}
    >
      <h2 className="price-catalog-section__title" id={`price-section-${props.id}`}>
        {props.labelBg}
      </h2>
      <div className="price-table" role="table" aria-label={props.labelBg}>
        <div className="price-table__head" role="rowgroup">
          <div className="price-table__row price-table__row--head" role="row">
            <span className="price-table__cell" role="columnheader">
              Код
            </span>
            <span
              className="price-table__cell price-table__cell--grow"
              role="columnheader"
            >
              Описание
            </span>
            <span
              className="price-table__cell price-table__cell--price"
              role="columnheader"
            >
              Труд
            </span>
          </div>
        </div>
        <div role="rowgroup">
          {props.items.map((item) => (
            <div className="price-table__row" role="row" key={item.code}>
              <span className="price-table__cell price-table__code" role="cell">
                {item.code}
              </span>
              <span
                className="price-table__cell price-table__cell--grow"
                role="cell"
              >
                {item.titleBg}
              </span>
              <span
                className="price-table__cell price-table__cell--price"
                role="cell"
              >
                {item.priceLabel}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
