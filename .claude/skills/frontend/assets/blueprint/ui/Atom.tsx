// Atom (primitive) — Test: imports no other component (ARCHITECTURE.md).
// SOURCE: src/ui/components/atoms/Button.tsx — pill CTA as button or in-app link.
import type { ReactElement, ReactNode } from "react";

function isAppPath(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}

export function AtomButton(props: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "text";
  href?: string;
  className?: string;
}): ReactElement {
  const variant = props.variant ?? "primary";
  const variantClass =
    variant === "secondary"
      ? "button--secondary"
      : variant === "text"
        ? "button--text"
        : "button--primary";
  const classes = `button ${variantClass} ${props.className ?? ""}`.trim();
  if (props.href !== undefined && isAppPath(props.href)) {
    return (
      <a href={props.href} className={classes}>
        {props.children}
      </a>
    );
  }
  return (
    <button type="button" className={classes}>
      {props.children}
    </button>
  );
}
