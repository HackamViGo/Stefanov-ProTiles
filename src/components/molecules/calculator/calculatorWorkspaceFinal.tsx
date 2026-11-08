/**
 * @file final-offer block inside the calculator workspace.
 */
"use client";

import type { ReactElement } from "react";
import type {
  FlowViewModel,
  EstimateViewModel,
} from "@/contracts/calculator/viewModels";
import type { CalculatorDisplayLabels } from "@/contracts/calculator/catalog";
import type {
  CalculatorFinalChannelsCopy,
  CalculatorPageViewModel,
} from "@/contracts/calculatorPage";
import { useCalculatorContactChannels } from "@/hooks/calculator/useCalculatorContactChannels";
import { ContactChooser } from "./ContactChooser";
import { FinalOffer } from "./FinalOffer";

/**
 * Renders the final offer screen when the wizard completes.
 *
 * @param props - Flow, estimate, labels, channels, and callbacks.
 */
export function CalculatorWorkspaceFinal(props: {
  flow: FlowViewModel;
  estimate: EstimateViewModel;
  badgeLabels: CalculatorDisplayLabels["badges"];
  moreLinesSuffixBg: string;
  backLabelBg: string;
  finalChannels: CalculatorFinalChannelsCopy;
  contactPhone: CalculatorPageViewModel["contactPhone"];
  onRestart: () => void;
  onInquiry: () => void;
  onBack: () => void;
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
      estimate={props.estimate}
      badgeLabels={props.badgeLabels}
      moreLinesSuffixBg={props.moreLinesSuffixBg}
      backLabelBg={props.backLabelBg}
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
      onBack={props.onBack}
    />
  );
}
