/**
 * @file DESIGN-SYSTEM.md — anthracite footer with the brand, navigation, and the year.
 */

import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import { BrandLockup } from "../../molecules/BrandLockup";

/**
 * Renders the site footer.
 *
 * @param props - Sentence, links, year, and nav label from Data.
 * @returns The footer organism.
 */
export function SiteFooter(props: {
  sentence: string;
  links: { href: string; label: string }[];
  year: string;
  navLabel: string;
}): ReactElement {
  return (
    <footer className="footer">
      <Container className="footer-grid">
        <div className="footer__about">
          <BrandLockup tone="footer" />
          <p>{props.sentence}</p>
        </div>
        <nav aria-label={props.navLabel}>
          {props.links.map((link) => (
            <a href={link.href} key={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <p className="footer__copy">{props.year}</p>
      </Container>
    </footer>
  );
}
