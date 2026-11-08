/**
 * @file final calculator offer and inquiry CTA.
 */

import type { ReactElement } from "react";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import { finalOfferEmptyMessageBg } from "@/contracts/calculator/finalOfferEmptyMessage";
import type {
  FlowViewModel,
  EstimateViewModel,
} from "@/contracts/calculator/viewModels";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import { Button } from "../../atoms/Button";
import { OfferPanel } from "./OfferPanel";

/**
 * Final-only offer screen with inquiry action.
 *
 * @param props - Flow final copy and estimate.
 */
export function FinalOffer(props: {
  flow: FlowViewModel;
  flowDefinition: FlowDefinition;
  answers: FlowAnswers;
  estimate: EstimateViewModel;
  badgeLabels: CalculatorDisplayLabels["badges"];
  moreLinesSuffixBg: string;
  photosSendLabelBg: string;
  channelsDisabled: boolean;
  channelChooser: ReactElement;
  onPhotosSend: () => void;
  onRestart: () => void;
  onInquiry: () => void;
}): ReactElement {
  const included = props.estimate.lines.filter(
    (line) => line.group === "included",
  );
  const hasTotal = props.estimate.totalLabelBg !== undefined;
  const showEmptySlot = !hasTotal && included.length === 0;
  const emptyOfferBg = finalOfferEmptyMessageBg({
    flow: props.flowDefinition,
    answers: props.answers,
    showEmptySlot,
    emptyOfferBg: props.flow.finalBg.emptyOfferBg,
    priorityOfferBg: props.flow.finalBg.priorityOfferBg,
  });
  const estimateForPanel: EstimateViewModel = {
    ...props.estimate,
    emptyOfferBg,
  };

  return (
    <div className="calculator-layout calculator-layout--final">
      <div className="calculator-final__shell">
        <h1 className="calculator-final__title" id="calculator-final-heading">
          {props.flow.finalBg.titleBg}
        </h1>
        <OfferPanel
          estimate={estimateForPanel}
          badgeLabels={props.badgeLabels}
          moreLinesSuffixBg={props.moreLinesSuffixBg}
          finalMode
          footerActions={
            <div className="calculator-final__footer">
              <div className="calculator-offer__actions calculator-offer__actions--final">
                <Button
                  variant="primary"
                  isCta
                  type="button"
                  onClick={props.onInquiry}
                >
                  {props.flow.finalBg.inquiryCtaBg}
                </Button>
                <Button
                  variant="secondary"
                  type="button"
                  disabled={props.channelsDisabled}
                  onClick={props.onPhotosSend}
                >
                  {props.photosSendLabelBg}
                </Button>
              </div>
              {props.channelChooser}
              <div className="calculator-final__restart">
                <Button variant="text" type="button" onClick={props.onRestart}>
                  {props.flow.finalBg.restartBg}
                </Button>
              </div>
            </div>
          }
        />
      </div>
    </div>
  );
}
