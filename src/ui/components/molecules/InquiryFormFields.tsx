/**
 * @file inquiry form field groups.
 */

import type { ReactElement } from "react";
import type { CalculatorHandoff } from "@/contracts/calculator/calculatorHandoff";
import type { InquiryFormLabels } from "@/contracts/contacts/inquiryFormLabels";
import { InquiryFormContactFields } from "./inquiryFormContactFields";

/**
 * Renders inquiry field groups.
 *
 * @param props - Service options, labels, and optional calculator handoff.
 */
export function InquiryFormFields(props: {
  serviceCategories: { value: string; label: string }[];
  labels: InquiryFormLabels;
  fieldErrors: Record<string, string>;
  defaultServiceCategory?: string;
  calculatorHandoff?: CalculatorHandoff;
  serviceHintBg?: string;
  fromCalculator?: boolean;
}): ReactElement {
  return (
    <>
      {props.calculatorHandoff ? (
        <>
          <input
            type="hidden"
            name="calculatorBranch"
            value={props.calculatorHandoff.branchId}
          />
          <input
            type="hidden"
            name="calculatorAnswersJson"
            value={props.calculatorHandoff.answersJson}
          />
          {props.calculatorHandoff.clientTotalLabelBg !== undefined ? (
            <input
              type="hidden"
              name="calculatorClientTotal"
              value={props.calculatorHandoff.clientTotalLabelBg}
            />
          ) : null}
        </>
      ) : null}
      <input
        type="text"
        name="companyWebsite"
        tabIndex={-1}
        autoComplete="off"
        className="sr-only"
        aria-hidden="true"
      />
      <InquiryFormContactFields
        serviceCategories={props.serviceCategories}
        labels={props.labels}
        fieldErrors={props.fieldErrors}
        serviceDefault={props.defaultServiceCategory ?? ""}
        {...(props.serviceHintBg !== undefined
          ? { serviceHintBg: props.serviceHintBg }
          : {})}
        {...(props.fromCalculator === true ? { fromCalculator: true } : {})}
      />
    </>
  );
}
