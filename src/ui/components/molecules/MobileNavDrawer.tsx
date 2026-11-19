/**
 * @file left-edge strip and slide-in drawer for mobile/tablet navigation.
 */
"use client";

import { useRef, type ReactElement } from "react";
import type { ThemeChoice } from "@/contracts/site/themeChoice";
import { useMobileNavEdgeGesture } from "@/ui/hooks/site/useMobileNavEdgeGesture";
import { useMobileNavPeekHint } from "@/ui/hooks/site/useMobileNavPeekHint";
import { Container } from "../atoms/Container";
import { NavLink } from "../atoms/NavLink";
import { ThemeMenu } from "./ThemeMenu";

type NavLinkItem = { href: string; label: string };

/**
 * Edge handle, backdrop, and navigation drawer below the header breakpoint.
 *
 * @param props - Open state, labels, links, theme menu, and navigation callbacks.
 */
export function MobileNavDrawer(props: {
  open: boolean;
  peekEnabled: boolean;
  menuId: string;
  mobileNavLabel: string;
  edgeOpenLabel: string;
  links: NavLinkItem[];
  linkIsActiveAction: (href: string) => boolean;
  theme: {
    menuLabel: string;
    choiceLabel: string;
    options: { id: ThemeChoice; label: string }[];
  };
  onOpenAction: () => void;
  onCloseAction: () => void;
  onNavigateAction: () => void;
}): ReactElement {
  const edgeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const peeking = useMobileNavPeekHint(props.peekEnabled && !props.open);

  useMobileNavEdgeGesture({
    enabled: props.peekEnabled,
    open: props.open,
    edgeRef,
    drawerRef,
    onOpenAction: props.onOpenAction,
    onCloseAction: props.onCloseAction,
  });

  const drawerClass = [
    "mobile-nav-drawer",
    props.open ? "mobile-nav-drawer--open" : "",
    peeking && !props.open ? "mobile-nav-drawer--peek" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <button
        ref={edgeRef}
        type="button"
        className="mobile-nav-edge"
        aria-label={props.edgeOpenLabel}
        aria-expanded={props.open}
        aria-controls={props.menuId}
        onClick={() => {
          if (!props.open) props.onOpenAction();
        }}
      />
      {props.open ? (
        <button
          type="button"
          className="mobile-nav-backdrop"
          aria-hidden="true"
          tabIndex={-1}
          onClick={props.onCloseAction}
        />
      ) : null}
      <aside
        ref={drawerRef}
        id={props.menuId}
        className={drawerClass}
        aria-hidden={!props.open}
        inert={!props.open}
      >
        <Container className="mobile-nav-drawer__inner">
          <nav
            className="site-nav site-nav--mobile"
            aria-label={props.mobileNavLabel}
          >
            {props.links.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                active={props.linkIsActiveAction(link.href)}
                onNavigate={props.onNavigateAction}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <ThemeMenu
            className="mobile-nav-drawer__theme"
            menuLabel={props.theme.menuLabel}
            choiceLabel={props.theme.choiceLabel}
            options={props.theme.options}
          />
        </Container>
      </aside>
    </>
  );
}
