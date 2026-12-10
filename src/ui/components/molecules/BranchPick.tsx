/**
 * @file hub category tile: BranchButton + BranchIcon + title and description.
 */

import type { MouseEvent, ReactElement } from "react";
import { BranchButton } from "../atoms/BranchButton";
import {
  BranchIcon,
  type BranchIconFallbackVariant,
} from "../atoms/BranchIcon";
import { StatusBadge, type StatusBadgeVariant } from "../atoms/StatusBadge";

/**
 * One selectable hub category tile.
 *
 * @param props - Icon, copy, optional paired badge, and click handler.
 */
export function BranchPick(props: {
  title: string;
  description: string;
  iconSrc: string;
  iconFallbackVariant: BranchIconFallbackVariant;
  useIconFallback?: boolean;
  disabled?: boolean;
  badge?: { variant: StatusBadgeVariant; label: string };
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}): ReactElement {
  return (
    <BranchButton
      onClick={props.onClick}
      {...(props.disabled === true ? { disabled: true } : {})}
    >
      <BranchIcon
        src={props.iconSrc}
        fallbackVariant={props.iconFallbackVariant}
        {...(props.useIconFallback === true ? { useFallback: true } : {})}
      />
      <h3 className="calculator-category__title">{props.title}</h3>
      <p className="calculator-category__description">{props.description}</p>
      {props.badge !== undefined ? (
        <span className="calculator-category__badge">
          <StatusBadge variant={props.badge.variant}>
            {props.badge.label}
          </StatusBadge>
        </span>
      ) : null}
    </BranchButton>
  );
}
