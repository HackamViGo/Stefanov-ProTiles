/**
 * @file a linked card with a photo, a number, a title, and a short line.
 */

import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";

/**
 * Renders one service or project card.
 *
 * @param props - Link target, display index, title, text, and photo metadata.
 */
function ServiceCard(props: {
  href: string;
  index: number;
  title: string;
  text: string;
  photoSrc: string;
  photoAlt: string;
}): ReactElement {
  return (
    <Link className="service-card" href={props.href}>
      <div className="service-card__media">
        <Image
          src={props.photoSrc}
          alt={props.photoAlt}
          className="service-card__image"
          fill
          sizes="(min-width: 64rem) 25vw, (min-width: 40rem) 50vw, 100vw"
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
    </Link>
  );
}

/** One linked card row for {@link ServiceCardsGrid}. */
export type ServiceCardItem = {
  /** Destination URL. */
  href: string;
  /** Stable display key / number label. */
  number: string;
  /** Card title. */
  title: string;
  /** Short supporting line. */
  text: string;
  /** Photo path under public/. */
  photoSrc: string;
  /** Accessible photo description. */
  photoAlt: string;
};

/**
 * Renders a row of service cards in the site grid layout.
 *
 * @param props - Card items with display numbers.
 * @returns Responsive grid of linked service cards.
 */
export function ServiceCardsGrid(props: {
  items: ServiceCardItem[];
}): ReactElement {
  return (
    <div className="services-grid">
      {props.items.map((item, index) => (
        <ServiceCard
          key={item.number}
          href={item.href}
          index={index}
          title={item.title}
          text={item.text}
          photoSrc={item.photoSrc}
          photoAlt={item.photoAlt}
        />
      ))}
    </div>
  );
}
