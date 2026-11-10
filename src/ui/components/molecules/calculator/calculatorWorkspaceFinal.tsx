/**
 * @file final-offer block inside the calculator workspace.
 */
"use client";

import type { ReactElement } from "react";
import type { FlowAnswers } from "@/contracts/calculator/answers";
import type { FlowDefinition } from "@/contracts/calculator/flow";
import type {
  FlowViewModel,
  EstimateViewModel,
} from "@/contracts/calculator/viewModels";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import type {
  CalculatorFinalChannelsCopy,
  CalculatorPageViewModel,
} from "@/contracts/calculator/calculatorPage";
import { useCalculatorContactChannels } from "@/ui/hooks/calculator/channels/useCalculatorContactChannels";
import { ContactChooser } from "./ContactChooser";
import { FinalOffer } from "./FinalOffer";

/**
 * Renders the final offer screen when the wizard completes.
 *
 * @param props - Flow, estimate, labels, channels, and callbacks.
 */
export function CalculatorWorkspaceFinal(props: {
  flow: FlowViewModel;
  flowDefinition: FlowDefinition;
  answers: FlowAnswers;
  estimate: EstimateViewModel;
  badgeLabels: CalculatorDisplayLabels["badges"];
  moreLinesSuffixBg: string;
  finalChannels: CalculatorFinalChannelsCopy;
  contactPhone: CalculatorPageViewModel["contactPhone"];
  onRestart: () => void;
  onInquiry: () => void;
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

  return (
    <FinalOffer
      flow={props.flow}
      flowDefinition={props.flowDefinition}
      answers={props.answers}
      estimate={props.estimate}
      badgeLabels={props.badgeLabels}
      moreLinesSuffixBg={props.moreLinesSuffixBg}
      photosSendLabelBg={props.finalChannels.photosSendLabelBg}
      channelsDisabled={!channels.canUseChannels}
      channelChooser={
        <ContactChooser
          whatsAppLabelBg={props.finalChannels.channelWhatsAppLabelBg}
          viberLabelBg={props.finalChannels.channelViberLabelBg}
          phoneLabelBg={props.finalChannels.channelPhoneLabelBg}
          disabled={!channels.canUseChannels}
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
      }
      onPhotosSend={() => {
        channels.openPhotosHandoff();
      }}
      onRestart={props.onRestart}
      onInquiry={props.onInquiry}
    />
  );
}
