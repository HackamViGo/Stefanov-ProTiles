/**
 * @file DESIGN-SYSTEM.md — pill button, or the same atom as a link when it has a path.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Renders the primary, secondary, or text pill from the site stylesheet.
 *
 * @param props - Label, variant, optional path, and extra class names.
 * @returns The button or link atom.
 */
export function Button(props: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "text";
  href?: string;
  className?: string;
  isCta?: boolean;
  type?: "button" | "submit";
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
    return (
      <a href={props.href} className={classes} {...cta}>
        {props.children}
      </a>
    );
  }
  return (
    <button type={props.type ?? "button"} className={classes} {...cta}>
      {props.children}
    </button>
  );
}
