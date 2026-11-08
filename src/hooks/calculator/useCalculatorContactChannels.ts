/**
 * @file open WhatsApp, Viber, phone, and clipboard from calculator final.
 */
"use client";

import { useCallback, useMemo } from "react";
import { joinCalculatorChannelSummary } from "../../contracts/calculator/calculatorChannelSummary";
import {
  buildTelUrl,
  buildViberChatUrl,
  buildWhatsAppClickUrl,
  digitsForWaMe,
  toE164Phone,
} from "../../contracts/calculator/contactChannelUrls";
import { copyCalculatorChannelSummary } from "./calculatorChannelClipboard";

type ChannelInput = {
  phone: string | null;
  branchTitleBg: string;
  totalLabelBg?: string | undefined;
  photosExtraLineBg?: string;
  copyConfirmBg: string;
  summaryHeaderTemplateBg: string;
  summaryTotalTemplateBg: string;
};

function fillSummaryTemplate(
  template: string,
  branch: string,
  total?: string,
): string {
  return template.replace("{branch}", branch).replace("{total}", total ?? "");
}

function buildSummary(input: ChannelInput, extraLine?: string): string {
  const lines = [
    fillSummaryTemplate(input.summaryHeaderTemplateBg, input.branchTitleBg),
  ];
  if (input.totalLabelBg !== undefined && input.totalLabelBg.trim() !== "") {
    lines.push(
      fillSummaryTemplate(
        input.summaryTotalTemplateBg,
        input.branchTitleBg,
        input.totalLabelBg,
      ),
    );
  }
  if (extraLine !== undefined && extraLine.trim() !== "") {
    lines.push(extraLine);
  }
  return joinCalculatorChannelSummary(lines);
}

/**
 * Channel actions for the calculator final screen.
 *
 * @param input - Phone from env, copy strings, and summary templates.
 * @returns Open-chat handlers and whether channels are available.
 */
export function useCalculatorContactChannels(input: ChannelInput): {
  canUseChannels: boolean;
  openWhatsApp: (extraLine?: string) => void;
  openViber: (extraLine?: string) => void;
  openPhone: () => void;
  openPhotosHandoff: () => void;
} {
  const e164 = input.phone !== null ? toE164Phone(input.phone) : null;
  const waDigits = input.phone !== null ? digitsForWaMe(input.phone) : null;
  const canUseChannels = waDigits !== null && e164 !== null;

  const openWhatsApp = useCallback(
    (extraLine?: string) => {
      if (waDigits === null) {
        return;
      }
      const text = buildSummary(input, extraLine);
      window.open(buildWhatsAppClickUrl(waDigits, text), "_blank", "noopener");
    },
    [input, waDigits],
  );

  const openViber = useCallback(
    (extraLine?: string) => {
      if (e164 === null) {
        return;
      }
      const text = buildSummary(input, extraLine);
      void copyCalculatorChannelSummary(text, input.copyConfirmBg);
      window.location.href = buildViberChatUrl(e164);
    },
    [e164, input],
  );

  const openPhone = useCallback(() => {
    if (e164 === null) {
      return;
    }
    window.location.href = buildTelUrl(e164);
  }, [e164]);

  const openPhotosHandoff = useCallback(() => {
    openWhatsApp(input.photosExtraLineBg);
  }, [input.photosExtraLineBg, openWhatsApp]);

  return useMemo(
    () => ({
      canUseChannels,
      openWhatsApp,
      openViber,
      openPhone,
      openPhotosHandoff,
    }),
    [canUseChannels, openPhotosHandoff, openPhone, openViber, openWhatsApp],
  );
}
