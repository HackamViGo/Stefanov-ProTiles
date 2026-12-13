/**
 * @file pill button, or the same atom as a link when it has a path.
 */

import Link from "next/link";
import type { ReactElement, ReactNode } from "react";

function isAppPath(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}

/**
 * Renders the primary, secondary, or text pill from the site stylesheet.
 *
 * @param props - Child label, variant, optional href, class name, CTA flag, and button type.
 */
export function Button(props: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "text";
  href?: string;
  className?: string;
  isCta?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  "aria-expanded"?: boolean;
  "aria-label"?: string | undefined;
  target?: string;
  rel?: string;
}): ReactElement {
  const variant = props.variant ?? "primary";
  const variantClass =
    variant === "secondary"
      ? "button--secondary"
      : variant === "text"
        ? "button--text"
        : "button--primary";
  const classes = `button ${variantClass} ${props.className ?? ""}`.trim();
  const cta =
    props.isCta === true && variant === "primary"
      ? ({ "data-cta": "primary" } as const)
      : {};

  if (props.href !== undefined) {
    if (isAppPath(props.href)) {
      return (
        <Link
          href={props.href}
          className={classes}
          aria-label={props["aria-label"]}
          {...cta}
        >
          {props.children}
        </Link>
      );
    }
    return (
      <a
        href={props.href}
        className={classes}
        aria-label={props["aria-label"]}
        target={props.target}
        rel={props.rel}
        {...cta}
      >
        {props.children}
      </a>
    );
  }
  return (
    <button
      type={props.type ?? "button"}
      className={classes}
      onClick={props.onClick}
      disabled={props.disabled === true}
      aria-expanded={props["aria-expanded"]}
      aria-label={props["aria-label"]}
      {...cta}
    >
      {props.children}
    </button>
  );
}
