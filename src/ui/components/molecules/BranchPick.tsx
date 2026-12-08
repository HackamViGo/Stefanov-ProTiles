/**
 * @file hub category tile: BranchButton + BranchIcon + title and description.
 */

import type { MouseEvent, ReactElement } from "react";
import { BranchButton } from "../atoms/BranchButton";
import {
  BranchIcon,
  type BranchIconFallbackVariant,
} from "../atoms/BranchIcon";

/**
 * One selectable hub category tile.
 *
 * @param props - Icon, copy, and click handler from the parent.
 */
export function BranchPick(props: {
  title: string;
  description: string;
  iconSrc: string;
  iconFallbackVariant: BranchIconFallbackVariant;
  useIconFallback?: boolean;
  disabled?: boolean;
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
    </BranchButton>
  );
}
