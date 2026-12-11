// Template (layout) — Test: arranges organisms only; no logic, hooks, or state (ARCHITECTURE.md).
// SOURCE: src/ui/components/templates/home/HomePageTemplate.tsx — slot wiring.
import type { ReactElement } from "react";
import type { EXAMPLE_PageViewModel } from "../contracts/viewModel";

export function EXAMPLE_PageTemplate(
  props: EXAMPLE_PageViewModel,
): ReactElement {
  return (
    <>
      <section className="EXAMPLE_PLACEHOLDER_SECTION">
        {props.trust.label}
      </section>
    </>
  );
}
