/**
 * @file fixed bar with the brand, navigation, theme, and a contact button.
 */
"use client";

import { usePathname } from "next/navigation";
import { useCallback, useId, useState, type ReactElement } from "react";
import type { SiteBrandLockup } from "../../../contracts/siteMeta";
import type { ThemeChoice } from "../../../contracts/themeChoice";
import { useMobileHeaderNav } from "../../../hooks/useMobileHeaderNav";
import { useMobileNavDismiss } from "../../../hooks/useMobileNavDismiss";
import { useThemeDocumentSync } from "../../../hooks/useThemeDocumentSync";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";
import { NavLink } from "../../atoms/NavLink";
import { SkipLink } from "../../atoms/SkipLink";
import { BrandLockup } from "../../molecules/BrandLockup";
import { ThemeMenu } from "../../molecules/ThemeMenu";

type HeaderLink = { href: string; label: string };

/**
 * Renders the site header.
 *
 * @param props - Brand lockup, nav links, contact CTA, skip link, and theme menu labels.
 */
export function SiteHeader(props: {
  brandLockup: SiteBrandLockup;
  links: HeaderLink[];
  contactLabel: string;
  contactHref: string;
  skipToContent: string;
  mainNavLabel: string;
  mobileNavLabel: string;
  brandOpenMenu: string;
  brandCloseMenu: string;
  theme: {
    menuLabel: string;
    choiceLabel: string;
    options: { id: ThemeChoice; label: string }[];
  };
}): ReactElement {
  const currentPath = usePathname();
  const mobileMenuId = useId();
  const isMobileHeaderNav = useMobileHeaderNav();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const mobileOpen = menuPath === currentPath;

  const toggleMobileMenu = useCallback(() => {
    setMenuPath(mobileOpen ? null : currentPath);
  }, [mobileOpen, currentPath]);

  const closeMobile = useCallback(() => {
    setMenuPath(null);
  }, []);

  useMobileNavDismiss(mobileOpen, mobileMenuId, closeMobile);
  useThemeDocumentSync();

  const linkIsActive = (href: string): boolean =>
    href === "/" ? currentPath === "/" : currentPath.startsWith(href);

  return (
    <header className="site-header">
      <SkipLink>{props.skipToContent}</SkipLink>
      <Container className="header-content">
        <BrandLockup
          brand={props.brandLockup}
          {...(isMobileHeaderNav
            ? {
                onActivate: toggleMobileMenu,
                expanded: mobileOpen,
                controls: mobileMenuId,
                openMenuLabel: props.brandOpenMenu,
                closeMenuLabel: props.brandCloseMenu,
              }
            : { href: "/" })}
        />
        <nav
          className="site-nav site-nav--desktop"
          aria-label={props.mainNavLabel}
        >
          {props.links.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              active={linkIsActive(link.href)}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <ThemeMenu
            className="header-actions__theme"
            menuLabel={props.theme.menuLabel}
            choiceLabel={props.theme.choiceLabel}
            options={props.theme.options}
          />
          <Button
            href={props.contactHref}
            isCta
            className="header-actions__cta"
          >
            {props.contactLabel}
          </Button>
        </div>
      </Container>
      {mobileOpen ? (
        <button
          type="button"
          className="mobile-nav-backdrop"
          aria-hidden="true"
          tabIndex={-1}
          onClick={closeMobile}
        />
      ) : null}
      <div
        id={mobileMenuId}
        className={
          mobileOpen
            ? "mobile-nav-panel mobile-nav-panel--open"
            : "mobile-nav-panel"
        }
        hidden={!mobileOpen}
      >
        <Container className="mobile-nav-panel__inner">
          <nav
            className="site-nav site-nav--mobile"
            aria-label={props.mobileNavLabel}
          >
            {props.links.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                active={linkIsActive(link.href)}
                onNavigate={closeMobile}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <ThemeMenu
            className="mobile-nav-panel__theme"
            menuLabel={props.theme.menuLabel}
            choiceLabel={props.theme.choiceLabel}
            options={props.theme.options}
          />
        </Container>
      </div>
    </header>
  );
}
