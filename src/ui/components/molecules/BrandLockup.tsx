/**
 * @file mark and words together.
 */

import Link from "next/link";
import type { ReactElement } from "react";
import type { SiteBrandLockup } from "@/contracts/site/siteMeta";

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

/**
 * Renders the mark with brand name lines from site metadata.
 *
 * @param props - Link path, footer tone, and extra classes.
 * @returns Linked wordmark and tagline for header or footer.
 */
export function BrandLockup(props: {
  brand: SiteBrandLockup;
  href: string;
  tone?: "default" | "footer";
  className?: string;
}): ReactElement {
  const rootClass =
    `brand ${props.tone === "footer" ? "brand--footer" : ""} ${props.className ?? ""}`.trim();

  return (
    <Link href={props.href} className={rootClass}>
      <BrandMarkup brand={props.brand} />
    </Link>
  );
}
