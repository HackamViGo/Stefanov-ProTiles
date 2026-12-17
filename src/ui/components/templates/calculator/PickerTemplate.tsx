/**
 * @file calculator hub layout (SPEC C3-1, C3-7).
 */
"use client";

import type { ReactElement } from "react";
import { useRouter } from "next/navigation";
import type { parseCalculatorPage } from "@/contracts/calculator/calculatorPageSchema";
import type { BranchDocument } from "@/contracts/calculator/types";
import { calculatorPath } from "@/contracts/site/siteRoutes";
import { BranchPicker } from "../../organisms/calculator/BranchPicker";
import { PageHero } from "../../organisms/shared/PageHero";

type HubPage = ReturnType<typeof parseCalculatorPage>;

/**
 * Renders the hub hero and category picker.
 *
 * @param props - Hub copy and tariff version from the loader.
 */
export function PickerTemplate(props: {
  page: HubPage;
  tariffVersion: string;
}): ReactElement {
  const router = useRouter();
  return (
    <>
      <PageHero
        eyebrow={props.page.heroEyebrowBg}
        title={props.page.heroTitleBg}
      >
        {props.page.heroLeadBg}
      </PageHero>
      <div className="calculator-workspace container-content">
        <BranchPicker
          page={props.page}
          tariffVersion={props.tariffVersion}
          onOpenBranch={(branchId: BranchDocument["id"]) => {
            router.push(calculatorPath(branchId));
          }}
        />
      </div>
    </>
  );
}
