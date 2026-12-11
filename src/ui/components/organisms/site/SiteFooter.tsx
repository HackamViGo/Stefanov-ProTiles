/**
 * @file anthracite footer with the brand, navigation, the year, and the theme menu.
 */

import Link from "next/link";
import type { ReactElement } from "react";
import { Container } from "../../atoms/Container";
import type { SiteThemeMenuCopy } from "@/contracts/site/siteChrome";
import type { SiteBrandLockup } from "@/contracts/site/siteMeta";
import { BrandLockup } from "../../molecules/BrandLockup";
import { ThemeMenu } from "../../molecules/ThemeMenu";

/**
 * Renders the site footer.
 *
 * @param props - Sentence, links, year, and nav label from Data.
 * @returns Site footer with legal line, navigation, and contact.
 */
export function SiteFooter(props: {
  brandLockup: SiteBrandLockup;
  sentence: string;
  links: { href: string; label: string }[];
  year: string;
  navLabel: string;
  theme: SiteThemeMenuCopy;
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
        <div className="footer__copy">
          <span>{props.year}</span>
          <ThemeMenu
            className="footer__theme"
            menuLabel={props.theme.menuLabel}
            choiceLabel={props.theme.choiceLabel}
            options={props.theme.options}
          />
        </div>
      </Container>
    </footer>
  );
}
