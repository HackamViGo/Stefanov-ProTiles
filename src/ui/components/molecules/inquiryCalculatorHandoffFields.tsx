/**
 * @file hidden calculator fields on the inquiry form.
 */

import type { ReactElement } from "react";
import type { CalculatorHandoff } from "@/contracts/calculator/calculatorHandoff";

/**
 * Hidden inputs carrying calculator session into the inquiry POST body.
 *
 * @param props - Parsed calculator handoff from the query string.
 */
export function InquiryCalculatorHandoffFields(props: {
  handoff: CalculatorHandoff;
}): ReactElement {
  return (
    <>
      <input type="hidden" name="calculatorBranch" value={props.handoff.branchId} />
      <input
        type="hidden"
        name="calculatorAnswersJson"
        value={props.handoff.answersJson}
      />
      {props.handoff.clientTotalLabelBg !== undefined ? (
        <input
          type="hidden"
          name="calculatorClientTotal"
          value={props.handoff.clientTotalLabelBg}
        />
      ) : null}
    </>
  );
}
