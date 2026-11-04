/**
 * @file DESIGN-SYSTEM.md — fixed bar with the brand, navigation, theme, and a contact button.
 */
"use client";

import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useState,
  type ReactElement,
} from "react";
import { Button } from "../../atoms/Button";
import { Container } from "../../atoms/Container";
import { SkipLink } from "../../atoms/SkipLink";
import { BrandLockup } from "../../molecules/BrandLockup";
import { NavLink } from "../../molecules/NavLink";
import { ThemeMenu } from "../../molecules/ThemeMenu";
import { useMobileHeaderNav } from "../../../hooks/useMobileHeaderNav";

/**
 * Renders the site header.
 * {@link useMobileHeaderNav}
 *
 * @param props - Links and the contact button.
 * @returns The header organism.
 */
export function SiteHeader(props: {
  links: { href: string; label: string }[];
  contactLabel: string;
  contactHref: string;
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

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") closeMobile();
    };
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const panel = document.getElementById(mobileMenuId);
      if (
        panel?.contains(target) ||
        target.closest(".brand--menu-toggle") !== null
      ) {
        return;
      }
      closeMobile();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown, true);
    document.body.classList.add("mobile-nav-open");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.body.classList.remove("mobile-nav-open");
    };
  }, [mobileOpen, closeMobile, mobileMenuId]);

  return (
    <header className="site-header">
      <SkipLink>Към съдържанието</SkipLink>
      <Container className="header-content">
        <BrandLockup
          {...(isMobileHeaderNav
            ? {
                onActivate: toggleMobileMenu,
                expanded: mobileOpen,
                controls: mobileMenuId,
              }
            : { href: "/" })}
        />
        <nav
          className="site-nav site-nav--desktop"
          aria-label="Главна навигация"
        >
          {props.links.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              current={
                link.href === "/"
                  ? currentPath === "/"
                  : currentPath.startsWith(link.href)
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <ThemeMenu className="header-actions__theme" />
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
            aria-label="Мобилна навигация"
          >
            {props.links.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                current={
                  link.href === "/"
                    ? currentPath === "/"
                    : currentPath.startsWith(link.href)
                }
                onNavigate={closeMobile}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <ThemeMenu className="mobile-nav-panel__theme" />
        </Container>
      </div>
    </header>
  );
}
