/**
 * @file inline JSON-LD data block (C15-7).
 */

import type { ReactElement } from "react";

/** Props of {@link JsonLdScript}. */
export type JsonLdScriptProps = {
  /** Structured data object to serialize. */
  data: Record<string, unknown>;
};

/**
 * Renders a `<script type="application/ld+json">` data block. Every `<` is
 * escaped as `<` so the text can never close the script element. A data
 * block is not executed, so the CSP nonce is not needed.
 *
 * @param props - The structured data object.
 * @returns The script element.
 */
export function JsonLdScript(props: JsonLdScriptProps): ReactElement {
  const json = JSON.stringify(props.data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
