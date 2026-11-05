/**
 * @file DESIGN-SYSTEM.md — a navigation link.
 */

import Link from "next/link";
import type { ReactElement, ReactNode } from "react";

/**
 * Renders one navigation link.
 */
export function NavLink(props: {
  href: string;
  active: boolean;
  children: ReactNode;
  onNavigate?: () => void;
}): ReactElement {
  const className = props.active
    ? "site-nav__link site-nav__link--active"
    : "site-nav__link";
  return (
    <Link
      href={props.href}
      className={className}
      {...(props.onNavigate !== undefined ? { onClick: props.onNavigate } : {})}
      {...(props.active ? { "aria-current": "page" as const } : {})}
    >
      {props.children}
    </Link>
  );
}
