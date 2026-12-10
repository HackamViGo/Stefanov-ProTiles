/**
 * @file one summary line: optional StatusBadge + label and amount.
 */

import type { ReactElement } from "react";
import { StatusBadge, type StatusBadgeVariant } from "../atoms/StatusBadge";

/**
 * One line in the live or final indicative summary.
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
    <li className="calculator-summary__line">
      <span className="calculator-summary__line-label">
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
        <span className="calculator-summary__line-note">{props.note}</span>
      ) : null}
      {props.amount !== undefined ? (
        <span className="calculator-summary__line-price">{props.amount}</span>
      ) : null}
    </li>
  );
}
