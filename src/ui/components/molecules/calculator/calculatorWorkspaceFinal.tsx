/**
 * @file final-offer block inside the calculator workspace.
 */
"use client";

import type { ReactElement } from "react";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import { finalOfferEmptyMessageBg } from "@/contracts/calculator/finalOfferEmptyMessage";
import type {
  EstimateViewModel,
  FlowViewModel,
} from "@/contracts/calculator/viewModels";
import type {
  CalculatorFinalChannelsCopy,
  CalculatorFinalLayoutCopy,
  CalculatorPageViewModel,
} from "@/contracts/calculator/calculatorPage";
import { CalculatorFinalOfferPanel } from "@/ui/hooks/calculator/workspace/calculatorFinalOfferPanel";
import { useCalculatorContactChannels } from "@/ui/hooks/calculator/channels/useCalculatorContactChannels";
import { Button } from "../../atoms/Button";

function ContactChooser(props: {
  whatsAppLabelBg: string;
  viberLabelBg: string;
  phoneLabelBg: string;
  disabled: boolean;
  onWhatsApp: () => void;
  onViber: () => void;
  onPhone: () => void;
}): ReactElement {
  return (
    <div className="calculator-final__channels">
      <Button
        variant="secondary"
        type="button"
        disabled={props.disabled}
        onClick={props.onWhatsApp}
      >
        {props.whatsAppLabelBg}
      </Button>
      <Button
        variant="secondary"
        type="button"
        disabled={props.disabled}
        onClick={props.onViber}
      >
        {props.viberLabelBg}
      </Button>
      <Button
        variant="secondary"
        type="button"
        disabled={props.disabled}
        onClick={props.onPhone}
      >
        {props.phoneLabelBg}
      </Button>
    </div>
  );
}

/**
 * Renders the final offer screen when the wizard completes.
 *
 * @param props - Flow, estimate, labels, channels, and footer actions.
 */
export function CalculatorWorkspaceFinal(props: {
  flow: FlowViewModel;
  flowDefinition: FlowDefinition;
  answers: FlowAnswers;
  estimate: EstimateViewModel;
  moreLinesSuffixBg: string;
  finalLayout: CalculatorFinalLayoutCopy;
  finalChannels: CalculatorFinalChannelsCopy;
  contactPhone: CalculatorPageViewModel["contactPhone"];
  badgeLabels: CalculatorDisplayLabels["badges"];
  onRestartAction: () => void;
  onInquiryAction: () => void;
}): ReactElement {
  const channels = useCalculatorContactChannels({
    phone: props.contactPhone,
    branchTitleBg: props.flow.titleBg,
    totalLabelBg: props.estimate.totalLabelBg,
    photosExtraLineBg: props.finalChannels.photosChannelExtraLineBg,
    copyConfirmBg: props.finalChannels.channelCopyConfirmBg,
    summaryHeaderTemplateBg: props.finalChannels.channelSummaryHeaderBg,
    summaryTotalTemplateBg: props.finalChannels.channelSummaryTotalBg,
  });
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
  const disabled = !channels.canUseChannels;
  const footer = (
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
      </div>
      <ContactChooser
        whatsAppLabelBg={props.finalChannels.channelWhatsAppLabelBg}
        viberLabelBg={props.finalChannels.channelViberLabelBg}
        phoneLabelBg={props.finalChannels.channelPhoneLabelBg}
        disabled={disabled}
        onWhatsApp={() => {
          channels.openWhatsApp();
        }}
        onViber={() => {
          channels.openViber();
        }}
        onPhone={() => {
          channels.openPhone();
        }}
      />
      <Button
        variant="text"
        type="button"
        disabled={disabled}
        onClick={() => {
          channels.openPhotosHandoff();
        }}
      >
        {props.finalChannels.photosSendLabelBg}
      </Button>
      <div className="calculator-final__restart">
        <Button variant="text" type="button" onClick={props.onRestartAction}>
          {props.flow.finalBg.restartBg}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="calculator-layout calculator-layout--final">
      <div className="calculator-final__shell">
        <p className="calculator-final__ready">
          {props.finalLayout.readyBadgeBg}
        </p>
        <h1 className="calculator-final__title" id="calculator-final-heading">
          {props.flow.finalBg.titleBg}
        </h1>
        <CalculatorFinalOfferPanel
          estimate={estimateForPanel}
          badgeLabels={props.badgeLabels}
          moreLinesSuffixBg={props.moreLinesSuffixBg}
          finalLayout={props.finalLayout}
          footerActions={footer}
        />
      </div>
    </div>
  );
}
