/**
 * @file one offer summary line: optional StatusBadge + label and amount.
 */

import type { ReactElement } from "react";
import { StatusBadge, type StatusBadgeVariant } from "../atoms/StatusBadge";

/**
 * One line in the live or final offer summary.
 *
 * @param props - Label, optional note, amount, and badge copy.
 */
export function SummaryRow(props: {
  label: string;
  note?: string;
  amount?: string;
  badgeVariant?: StatusBadgeVariant;
  badgeLabel?: string;
}): ReactElement {
  return (
    <li className="calculator-offer__line">
      <span className="calculator-offer__line-label">
        {props.label}
        {props.badgeLabel !== undefined && props.badgeVariant !== undefined ? (
          <>
            {" "}
            <StatusBadge variant={props.badgeVariant}>
              {props.badgeLabel}
            </StatusBadge>
          </>
        ) : null}
      </span>
      {props.note !== undefined ? (
        <span className="calculator-offer__line-note">{props.note}</span>
      ) : null}
      {props.amount !== undefined ? (
        <span className="calculator-offer__line-price">{props.amount}</span>
      ) : null}
    </li>
  );
}
