/**
 * @file final calculator offer and inquiry CTA.
 */

import type { ReactElement } from "react";
import type { FlowViewModel, EstimateViewModel } from "@/contracts/calculator/viewModels";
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
  estimate: EstimateViewModel;
  badgeLabels: CalculatorDisplayLabels["badges"];
  moreLinesSuffixBg: string;
  backLabelBg: string;
  photosSendLabelBg: string;
  channelsDisabled: boolean;
  channelChooser: ReactElement;
  onPhotosSend: () => void;
  onRestart: () => void;
  onInquiry: () => void;
  onBack: () => void;
}): ReactElement {
  return (
    <div className="calculator-layout calculator-layout--final">
      <div>
        <h1 className="calculator-final__title">{props.flow.finalBg.titleBg}</h1>
        <OfferPanel
          estimate={props.estimate}
          badgeLabels={props.badgeLabels}
          moreLinesSuffixBg={props.moreLinesSuffixBg}
          finalMode
          footerActions={
            <div className="calculator-final__footer">
              <div className="calculator-offer__actions">
                <Button variant="primary" isCta type="button" onClick={props.onInquiry}>
                  {props.flow.finalBg.inquiryCtaBg}
                </Button>
              </div>
              {props.channelChooser}
              <Button
                variant="secondary"
                type="button"
                disabled={props.channelsDisabled}
                onClick={props.onPhotosSend}
              >
                {props.photosSendLabelBg}
              </Button>
              <p className="calculator-final__photos-hint">
                {props.flow.finalBg.photosHintBg}
              </p>
              <div className="calculator-final__back">
                <Button variant="text" type="button" onClick={props.onBack}>
                  {props.backLabelBg}
                </Button>
              </div>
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
