/**
 * @file DESIGN-SYSTEM.md — a navigation link.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Renders one navigation link.
 *
 * @param props - Path, label, current state, and an optional close handler.
 * @returns The navigation link molecule.
 */
export function NavLink(props: {
  href: string;
  current: boolean;
  children: ReactNode;
  onNavigate?: () => void;
}): ReactElement {
  const className = props.current
    ? "site-nav__link site-nav__link--active"
    : "site-nav__link";
  return (
    <a
      href={props.href}
      onClick={props.onNavigate}
      className={className}
      {...(props.current ? { "aria-current": "page" as const } : {})}
    >
      {props.children}
    </a>
  );
}
