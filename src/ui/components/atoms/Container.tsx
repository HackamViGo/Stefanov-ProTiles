/**
 * @file the page width and side inset.
 */

import type { ReactElement, ReactNode } from "react";

/**
 * Centers content on the container width.
 *
 * @param props - The content inside the width and an optional extra class.
 * @returns Centered content column within the site max width.
 */
export function Container(props: {
  children: ReactNode;
  className?: string;
}): ReactElement {
  const extra = props.className ?? "";
  return <div className={`container ${extra}`.trim()}>{props.children}</div>;
}
