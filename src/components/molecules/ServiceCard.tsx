/**
 * @file DESIGN-SYSTEM.md — a linked card with a photo, a number, a title, and a short line.
 */

import type { ReactElement } from "react";

/**
 * Renders one service or project card.
 *
 * @param props - Path, index, title, text, and photo.
 * @returns The card molecule.
 */
export function ServiceCard(props: {
  href: string;
  index: number;
  title: string;
  text: string;
  photoSrc: string;
  photoAlt: string;
}): ReactElement {
  return (
    <a className="service-card" href={props.href}>
      <div className="service-card__media">
        <img
          src={props.photoSrc}
          alt={props.photoAlt}
          className="service-card__image"
        />
      </div>
      <div className="service-card__body">
        <span className="service-card__count">0{props.index + 1}</span>
        <h3>{props.title}</h3>
        <p>{props.text}</p>
        <span aria-hidden="true" className="service-card__arrow">
          ↗
        </span>
      </div>
    </a>
  );
}
