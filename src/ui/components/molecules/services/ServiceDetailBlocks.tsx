/**
 * @file shared blocks for service detail story copy.
 */

import type { ReactElement, ReactNode } from "react";
import type { ServiceDetailPageViewModel } from "@/contracts/services/serviceDetailPage";

/** Bolds the text before the first colon; a bullet without one stays plain. */
function labelledBullet(item: string): ReactNode {
  const colon = item.indexOf(":");
  if (colon === -1) return item;
  return (
    <>
      <strong>{item.slice(0, colon)}</strong>
      {item.slice(colon)}
    </>
  );
}

/**
 * One editorial section (paragraphs, bullets, subsections).
 *
 * @param props - Section content from Logic.
 */
export function ServiceSection(
  props: ServiceDetailPageViewModel["sections"][number],
): ReactElement {
  return (
    <div className="service-detail__block">
      <h2>{props.title}</h2>
      {props.paragraphs?.map((paragraph) => (
        <p key={paragraph.slice(0, 32)}>{paragraph}</p>
      ))}
      {props.bullets !== undefined && props.bullets.length > 0 ? (
        <ul className="service-detail__bullets">
          {props.bullets.map((item) => (
            <li key={item.slice(0, 32)}>
              {props.boldLabels === true ? labelledBullet(item) : item}
            </li>
          ))}
        </ul>
      ) : null}
      {props.subsections?.map((sub) => (
        <div key={sub.title} className="service-detail__subsection">
          <h3>{sub.title}</h3>
          {sub.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Lead paragraphs above the first section heading.
 *
 * @param props - Intro paragraph list.
 */
export function ServiceDetailIntro(props: {
  paragraphs: string[];
  statement?: boolean;
}): ReactElement {
  return (
    <div
      className={[
        "service-detail__block",
        "service-detail__block--intro",
        ...(props.statement ? ["service-detail__block--statement"] : []),
      ].join(" ")}
    >
      {props.paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 32)}>{paragraph}</p>
      ))}
    </div>
  );
}
