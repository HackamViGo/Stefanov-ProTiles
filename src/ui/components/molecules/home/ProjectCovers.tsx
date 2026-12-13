/**
 * @file project covers: a swipeable track with two arrows and dots (C14-10).
 */
"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";
import { useProjectCovers } from "@/ui/hooks/home/useProjectCovers";

/** One cover slide. */
export type ProjectCover = {
  /** Link target of the slide. */
  href: string;
  /** Caption title. */
  title: string;
  /** Caption line under the title. */
  text: string;
  /** Photo path under public/. */
  photoSrc: string;
  /** Accessible photo description. */
  photoAlt: string;
};

/**
 * Renders the cover track, the arrows and the position dots.
 *
 * @param props - Covers and the two arrow labels.
 * @returns Slides that snap horizontally.
 */
export function ProjectCovers(props: {
  items: ProjectCover[];
  previousLabel: string;
  nextLabel: string;
}): ReactElement {
  const { trackRef, current, showPrevious, showNext } = useProjectCovers(
    props.items.length,
  );
  return (
    <div className="project-covers">
      <div className="project-covers__track" ref={trackRef}>
        {props.items.map((item) => (
          <Link
            key={item.photoSrc}
            className="project-covers__slide"
            href={item.href}
          >
            <Image
              src={item.photoSrc}
              alt={item.photoAlt}
              className="project-covers__image"
              fill
              sizes="(min-width: 47rem) 60vw, 100vw"
            />
            <span className="project-covers__caption">
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </span>
          </Link>
        ))}
      </div>
      <button
        type="button"
        className="project-covers__arrow project-covers__arrow--prev"
        aria-label={props.previousLabel}
        onClick={showPrevious}
      >
        <span aria-hidden="true">‹</span>
      </button>
      <button
        type="button"
        className="project-covers__arrow project-covers__arrow--next"
        aria-label={props.nextLabel}
        onClick={showNext}
      >
        <span aria-hidden="true">›</span>
      </button>
      <div className="project-covers__dots" aria-hidden="true">
        {props.items.map((item, index) => (
          <i
            key={item.photoSrc}
            className={
              index === current
                ? "project-covers__dot project-covers__dot--on"
                : "project-covers__dot"
            }
          />
        ))}
      </div>
    </div>
  );
}
