/**
 * @file DESIGN-SYSTEM.md — mark and words together.
 */

import Link from "next/link";
import type { ReactElement } from "react";

function BrandMarkup(): ReactElement {
  return (
    <>
      <span className="brand__mark" aria-hidden="true">
        <span className="brand__tile brand__tile--gold" />
        <span className="brand__tile brand__tile--muted" />
        <span className="brand__tile brand__tile--muted" />
        <span className="brand__tile brand__tile--gold" />
      </span>
      <span className="brand__text">
        <span className="brand__name">STEFANOV</span>
        <span className="brand__tagline">ProTiles Varna</span>
      </span>
    </>
  );
}

/**
 * Renders the mark with STEFANOV and ProTiles Varna.
 *
 * @param props - Link path, menu button behavior, footer tone, and extra classes.
 * @returns The brand molecule.
 */
export function BrandLockup(props: {
  href?: string;
  onActivate?: () => void;
  expanded?: boolean;
  controls?: string;
  openMenuLabel?: string;
  closeMenuLabel?: string;
  tone?: "default" | "footer";
  className?: string;
}): ReactElement {
  const rootClass =
    `brand ${props.tone === "footer" ? "brand--footer" : ""} ${props.className ?? ""}`.trim();

  if (props.onActivate !== undefined) {
    const label =
      props.expanded === true
        ? (props.closeMenuLabel ?? "Close menu")
        : (props.openMenuLabel ?? "Open menu");
    return (
      <button
        type="button"
        className={`${rootClass} brand--menu-toggle`}
        aria-expanded={props.expanded ?? false}
        aria-controls={props.controls}
        aria-label={`STEFANOV ProTiles Varna — ${label}`}
        onClick={props.onActivate}
      >
        <BrandMarkup />
      </button>
    );
  }

  return (
    <Link href={props.href ?? "/"} className={rootClass}>
      <BrandMarkup />
    </Link>
  );
}
