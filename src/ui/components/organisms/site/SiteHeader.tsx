/**
 * @file fixed bar with the brand, navigation, theme, and a contact button.
 */
"use client";

import { usePathname } from "next/navigation";
import { useCallback, useId, useState, type ReactElement } from "react";
import type { SiteChromeViewModel } from "@/contracts/site/siteChrome";
import { useMobileHeaderNav } from "@/ui/hooks/site/useMobileHeaderNav";
import { useMobileNavDismiss } from "@/ui/hooks/site/useMobileNavDismiss";
import { useThemeDocumentSync } from "@/ui/hooks/site/useThemeDocumentSync";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";
import { MenuIcon } from "../../atoms/MenuIcon";
import { NavLink } from "../../atoms/NavLink";
import { SkipLink } from "../../atoms/SkipLink";
import { BrandLockup } from "../../molecules/BrandLockup";
import { ContactButton } from "../../molecules/ContactButton";
import { MobileNavDrawer } from "../../molecules/MobileNavDrawer";
import { ThemeMenu } from "../../molecules/ThemeMenu";

/**
 * Renders the site header.
 *
 * @param props - Brand lockup, nav links, contact CTA, skip link, and theme menu labels.
 */
export function SiteHeader(props: SiteChromeViewModel["header"]): ReactElement {
  const currentPath = usePathname();
  const mobileMenuId = useId();
  const isMobileHeaderNav = useMobileHeaderNav();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const mobileOpen = menuPath === currentPath;

  const openMobile = useCallback(() => {
    setMenuPath(currentPath);
  }, [currentPath]);

  const closeMobile = useCallback(() => {
    setMenuPath(null);
  }, []);

  useMobileNavDismiss(isMobileHeaderNav, mobileOpen, mobileMenuId, closeMobile);
  useThemeDocumentSync();

  const linkIsActive = (href: string): boolean =>
    href === "/" ? currentPath === "/" : currentPath.startsWith(href);

  return (
    <header className="site-header">
      <SkipLink>{props.skipToContent}</SkipLink>
      <Container className="header-content">
        <button
          type="button"
          className="header-menu-toggle"
          aria-label={props.brandOpenMenu}
          aria-expanded={mobileOpen}
          aria-controls={mobileMenuId}
          onClick={mobileOpen ? closeMobile : openMobile}
        >
          <MenuIcon />
        </button>
        <BrandLockup brand={props.brandLockup} href="/" />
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
          {props.call === null ? null : (
            <>
              <ContactButton
                kind="call"
                phone={props.call.phone}
                label={props.call.maskedLabel}
                accessibleLabel={`${props.call.label}, ${props.call.maskedLabel}`}
                className="contact-button--pill header-call header-call--pill"
              />
              <ContactButton
                kind="call"
                phone={props.call.phone}
                label={props.call.label}
                iconOnly
                className="header-call header-call--icon"
              />
            </>
          )}
          <Button
            href={props.contactHref}
            isCta
            className="header-actions__cta"
          >
            {props.contactLabel}
          </Button>
        </div>
      </Container>
      <MobileNavDrawer
        open={mobileOpen}
        peekEnabled={isMobileHeaderNav}
        menuId={mobileMenuId}
        mobileNavLabel={props.mobileNavLabel}
        links={props.links}
        linkIsActiveAction={linkIsActive}
        themeMenu={
          <ThemeMenu
            className="mobile-nav-drawer__theme"
            menuLabel={props.theme.menuLabel}
            choiceLabel={props.theme.choiceLabel}
            options={props.theme.options}
          />
        }
        onOpenAction={openMobile}
        onCloseAction={closeMobile}
        onNavigateAction={closeMobile}
      />
    </header>
  );
}
