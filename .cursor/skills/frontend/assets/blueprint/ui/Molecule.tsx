// Molecule (composite) — Test: imports atoms only, not other molecules (ARCHITECTURE.md).
// SOURCE: src/ui/components/molecules/SectionHeading.tsx — eyebrow + title + lead.
import type { ReactElement, ReactNode } from "react";

export function EXAMPLE_SectionHeading(props: {
  eyebrow: string;
  title: string;
  titleId?: string;
  children?: ReactNode;
  level?: 1 | 2;
}): ReactElement {
  const level = props.level ?? 2;
  return (
    <div className="section-heading">
      <span className="eyebrow">{props.eyebrow}</span>
      {level === 1 ? (
        <h1 id={props.titleId}>{props.title}</h1>
      ) : (
        <h2 id={props.titleId}>{props.title}</h2>
      )}
      {props.children != null && props.children !== "" ? (
        <p>{props.children}</p>
      ) : null}
    </div>
  );
}
