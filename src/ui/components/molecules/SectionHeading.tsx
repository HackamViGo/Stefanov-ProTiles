/**
 * @file eyebrow plus section title block.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Renders the label, heading, and optional lead sentence.
 *
 * @param props - Eyebrow text, title, and children as the lead.
 * @returns Eyebrow, title, and optional lead for a page section.
 */
export function SectionHeading(props: {
  eyebrow?: string;
  title: string;
  brand?: string;
  titleId?: string;
  children?: ReactNode;
  level?: 1 | 2;
}): ReactElement {
  const level = props.level ?? 2;
  return (
    <div className="section-heading">
      {props.eyebrow !== undefined ? (
        <span className="eyebrow">{props.eyebrow}</span>
      ) : null}
      {level === 1 ? (
        <h1 id={props.titleId}>
          {props.brand !== undefined ? (
            <span className="section-heading__brand">
              <em>{props.brand}</em>
            </span>
          ) : null}
          {props.title}
        </h1>
      ) : (
        <h2 id={props.titleId}>{props.title}</h2>
      )}
      {props.children != null && props.children !== "" ? (
        <p>{props.children}</p>
      ) : null}
    </div>
  );
}
