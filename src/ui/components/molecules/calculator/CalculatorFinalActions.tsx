/**
 * @file final Offer inquiry, call, and restart actions.
 */
"use client";

import type { ReactElement } from "react";
import type {
  CalculatorFinalChannelsCopy,
  CalculatorPageViewModel,
} from "@/contracts/calculator/calculatorPage";
import type { FlowViewModel } from "@/contracts/calculator/viewModels";
import { useCalculatorContactChannels } from "@/ui/hooks/calculator/channels/useCalculatorContactChannels";
import { Button } from "../../atoms/Button";

/**
 * Renders the primary Inquiry action, optional Call action, and restart.
 *
 * @param props - Final copy, phone availability, and action callbacks.
 * @returns Final Offer action group.
 */
export function CalculatorFinalActions(props: {
  flow: FlowViewModel;
  finalChannels: CalculatorFinalChannelsCopy;
  contactPhone: CalculatorPageViewModel["contactPhone"];
  onInquiryAction: () => void;
  onRestartAction: () => void;
}): ReactElement {
  const phone = useCalculatorContactChannels(props.contactPhone);
  return (
    <div className="calculator-final__footer">
      <div className="calculator-offer__actions calculator-offer__actions--final">
        <Button
          variant="primary"
          isCta
          type="button"
          onClick={props.onInquiryAction}
        >
          {props.flow.finalBg.inquiryCtaBg}
        </Button>
        {phone.canUse ? (
          <Button
            variant="secondary"
            type="button"
            onClick={() => {
              phone.open();
            }}
          >
            {props.finalChannels.channelPhoneLabelBg}
          </Button>
        ) : null}
      </div>
      <div className="calculator-final__restart">
        <Button variant="text" type="button" onClick={props.onRestartAction}>
          {props.flow.finalBg.restartBg}
        </Button>
      </div>
    </div>
  );
}
