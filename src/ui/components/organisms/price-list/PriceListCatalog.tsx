/**
 * @file ordered catalog sections on the price list page (P2-1, P2-2).
 */

import type { ReactElement } from "react";
import type {
  PriceListPageViewModel,
  PriceListRowViewModel,
  PriceListSectionViewModel,
} from "@/contracts/price-list/priceListPage";
import { StatusBadge } from "../../atoms/StatusBadge";
import { Container } from "../../atoms/Container";
import { SectionHeading } from "../../molecules/SectionHeading";

function PriceListPriceCell(props: {
  price: PriceListRowViewModel["price"];
}): ReactElement {
  const { price } = props;
  if (price.mode === "amount") {
    return (
      <span className="price-list-row__price" data-price-mode="amount">
        {price.text}
      </span>
    );
  }
  if (price.mode === "catalogLabel") {
    return (
      <span
        className="price-list-row__price price-list-row__price--label"
        data-price-mode="catalogLabel"
      >
        <StatusBadge variant={price.variant}>{price.label}</StatusBadge>
        <span className="price-list-row__catalog-label">{price.text}</span>
      </span>
    );
  }
  return (
    <span className="price-list-row__price" data-price-mode="badge">
      <StatusBadge variant={price.variant}>{price.label}</StatusBadge>
    </span>
  );
}

function PriceListSectionBlock(props: {
  section: PriceListSectionViewModel;
  tableHeaders: PriceListPageViewModel["tableHeaders"];
}): ReactElement {
  const { section, tableHeaders } = props;
  return (
    <section
      className="price-list-section"
      aria-labelledby={`price-list-${section.sectionId}`}
    >
      <Container>
        <SectionHeading
          level={2}
          title={section.title}
          titleId={`price-list-${section.sectionId}`}
        />
        <div className="price-list-table" role="table">
          <div className="price-list-table__head sr-only" role="rowgroup">
            <div className="price-list-table__header-row" role="row">
              <span className="price-list-table__header" role="columnheader">
                {tableHeaders.description}
              </span>
              <span className="price-list-table__header" role="columnheader">
                {tableHeaders.labor}
              </span>
            </div>
          </div>
          <div className="price-list-table__body" role="rowgroup">
            {section.rows.map((row, index) => (
              <div
                className="price-list-row"
                key={`${section.sectionId}-${String(index)}`}
                role="row"
              >
                <span className="price-list-row__name" role="cell">
                  {row.titleBg}
                </span>
                <span className="price-list-row__price-cell" role="cell">
                  <PriceListPriceCell price={row.price} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

/**
 * Renders every catalog section on the price list.
 *
 * @param props - Sections in catalog order.
 */
export function PriceListCatalog(props: {
  sections: PriceListSectionViewModel[];
  tableHeaders: PriceListPageViewModel["tableHeaders"];
}): ReactElement {
  return (
    <div className="price-list-catalog">
      {props.sections.map((section) => (
        <PriceListSectionBlock
          key={section.sectionId}
          section={section}
          tableHeaders={props.tableHeaders}
        />
      ))}
    </div>
  );
}
