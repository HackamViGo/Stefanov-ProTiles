/**
 * @file scrollable review box; the first three slide up once (C14-9).
 */
"use client";

import type { ReactElement } from "react";
import { useRevealOnce } from "@/ui/hooks/home/useRevealOnce";

/**
 * Renders the reviews as stacked articles without a heading.
 *
 * @param props - Accessible label and the reviews.
 * @returns A focusable, scrollable region.
 */
export function ReviewStack(props: {
  label: string;
  items: { quote: string; source: string }[];
}): ReactElement {
  const { ref, state } = useRevealOnce<HTMLDivElement>();
  return (
    <div
      className="review-stack"
      role="region"
      // The box scrolls, so a keyboard user must be able to focus it (C14-9).
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region needs keyboard focus to scroll
      tabIndex={0}
      aria-label={props.label}
      data-reveal={state}
      ref={ref}
    >
      {props.items.map((item, index) => (
        <article
          key={`${String(index)}-${item.source}`}
          className="review-stack__item"
        >
          <p>{item.quote}</p>
          <small>{item.source}</small>
        </article>
      ))}
    </div>
  );
}
