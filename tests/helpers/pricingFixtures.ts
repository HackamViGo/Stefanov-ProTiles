/**
 * @file shared pricing label fixtures for unit tests.
 */

import type { PriceListPageCopy } from "@/contracts/price-list/priceListPageSchema";
import type { PricingDisplayLabels } from "@/contracts/pricing/displayLabelsSchema";

export const pricingDisplayLabelsFixture: PricingDisplayLabels = {
  units: {
    m2: "m²",
    linear_m: "л.м.",
    item: "бр.",
    cm: "см",
    fixed: "фиксирана",
    percent: "%",
  },
  catalog: {
    prefixFrom: "от ",
    suffixLabor: " (труд)",
    fromOffer: "от оферта",
    quotationRequired: "след оглед / оферта",
    inspectionRequired: "след оглед",
    complimentaryLabor: "подарък (труд)",
    includedInPackage: "включено в пакета",
    missingPrice: "—",
    perUnitSeparator: " / ",
    quantityTimesSeparator: " × ",
    quantityEqualsSeparator: " = ",
  },
  offerBadges: {
    inspection: "Оглед",
    quotation: "Оферта",
    included: "Включено",
    gift: "Подарък",
  },
};

export const priceListPageCopyFixture: PriceListPageCopy = {
  sectionLabels: {
    bathroom: "Пакети за баня",
    tile: "Полагане на плочки",
    preparation: "Подготовка и изравняване",
    waterproofing: "Хидроизолация",
    detail: "Детайли и обработки",
    grout: "Фугиране и силикон",
    exterior: "Външни площи",
    demolition: "Демонтаж и къртене",
  },
  tableHeaders: {
    description: "Описание",
    labor: "Труд",
  },
};
