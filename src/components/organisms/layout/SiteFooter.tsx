/**
 * @file DESIGN-SYSTEM.md — anthracite footer with the brand, navigation, and the year.
 */

import Link from "next/link";
import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import type { SiteBrandLockup } from "../../../contracts/siteMeta";
import { BrandLockup } from "../../molecules/BrandLockup";

/**
 * Renders the site footer.
 *
 * @param props - Sentence, links, year, and nav label from Data.
 * @returns The footer organism.
 */
export function SiteFooter(props: {
  brandLockup: SiteBrandLockup;
  sentence: string;
  links: { href: string; label: string }[];
  year: string;
  navLabel: string;
}): ReactElement {
  return (
    <footer className="footer">
      <Container className="footer-grid">
        <div className="footer__about">
          <BrandLockup brand={props.brandLockup} href="/" tone="footer" />
          <p>{props.sentence}</p>
        </div>
        <nav aria-label={props.navLabel}>
          {props.links.map((link) => (
            <Link href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="footer__copy">{props.year}</p>
      </Container>
    </footer>
  );
}
