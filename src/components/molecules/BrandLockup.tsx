/**
 * @file DESIGN-SYSTEM.md — mark and words together.
 */

import Link from "next/link";
import type { ReactElement } from "react";
import type { SiteBrandLockup } from "../../contracts/siteMeta";

function BrandMarkup(props: { brand: SiteBrandLockup }): ReactElement {
  return (
    <>
      <span className="brand__mark" aria-hidden="true">
        <span className="brand__tile brand__tile--gold" />
        <span className="brand__tile brand__tile--muted" />
        <span className="brand__tile brand__tile--muted" />
        <span className="brand__tile brand__tile--gold" />
      </span>
      <span className="brand__text">
        <span className="brand__name">{props.brand.nameLine}</span>
        <span className="brand__tagline">{props.brand.tagline}</span>
      </span>
    </>
  );
}

type BrandLockupBaseProps = {
  brand: SiteBrandLockup;
  tone?: "default" | "footer";
  className?: string;
};

type BrandLockupLinkProps = BrandLockupBaseProps & {
  href: string;
  onActivate?: undefined;
};

type BrandLockupMenuProps = BrandLockupBaseProps & {
  href?: undefined;
  onActivate: () => void;
  expanded?: boolean;
  controls?: string;
  openMenuLabel: string;
  closeMenuLabel: string;
};

/**
 * Renders the mark with brand name lines from site metadata.
 *
 * @param props - Link path, menu button behavior, footer tone, and extra classes.
 * @returns The brand molecule.
 */
export function BrandLockup(
  props: BrandLockupLinkProps | BrandLockupMenuProps,
): ReactElement {
  const rootClass =
    `brand ${props.tone === "footer" ? "brand--footer" : ""} ${props.className ?? ""}`.trim();

  if (props.onActivate !== undefined) {
    const label =
      props.expanded === true ? props.closeMenuLabel : props.openMenuLabel;
    return (
      <button
        type="button"
        className={`${rootClass} brand--menu-toggle`}
        aria-expanded={props.expanded ?? false}
        aria-controls={props.controls}
        aria-label={`${props.brand.ariaPrefix} — ${label}`}
        onClick={props.onActivate}
      >
        <BrandMarkup brand={props.brand} />
      </button>
    );
  }

  return (
    <Link href={props.href} className={rootClass}>
      <BrandMarkup brand={props.brand} />
    </Link>
  );
}
