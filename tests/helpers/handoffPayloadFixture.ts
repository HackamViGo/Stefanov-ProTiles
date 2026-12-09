/**
 * @file shared hand-off payload sample for contract and e2e tests.
 */

import type { HandoffPayload } from "@/contracts/handoff/handoffPayload";

export const bathroomHandoffPayloadFixture: HandoffPayload = {
  version: 1,
  savedAt: Date.now(),
  tariffVersion: "2026-01",
  branch: "bathroom",
  lines: [
    { label: "Баня до 15 м²", amount: "от 1250 €" },
    { label: "Къртене", badge: { variant: "inspection", label: "след оглед" } },
  ],
  boardGroups: {
    included: [{ label: "Баня до 15 м²", amount: "от 1250 €" }],
    afterVisit: [
      {
        label: "Къртене",
        badge: { variant: "inspection", label: "след оглед" },
      },
    ],
  },
  total: { label: "Вашата ориентировъчна цена", value: "от 1250 €" },
  service: "bathroom",
  finalBg: {
    titleBg: "Вашата ориентировъчна цена",
    offerTitleBg: "Обобщение",
    includedGroupBg: "Какво включва",
    afterVisitGroupBg: "Обсъждаме при оглед",
    totalLabelBg: "Ориентировъчна цена",
    disclaimerBg: "Това е ориентир.",
    eyebrowBg: "Готово",
  },
};
