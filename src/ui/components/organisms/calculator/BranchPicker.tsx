/**
 * @file hub category grid with resume dialog (SPEC C3-1, C4.4).
 */
"use client";

import type { parseCalculatorPage } from "@/contracts/calculator/calculatorPageSchema";
import {
  resolveHubBranchTileAction,
  resolveHubResumeBranches,
} from "@/contracts/calculator/persistence";
import type { BranchDocument } from "@/contracts/calculator/types";
import { BranchPick } from "../../molecules/BranchPick";
import { DecisionDialog } from "../../molecules/DecisionDialog";
import { createCalculatorStorage } from "@/ui/hooks/calculator/createCalculatorStorage";
import { useEffect, useMemo, useState } from "react";
import type { ReactElement } from "react";

type HubPage = ReturnType<typeof parseCalculatorPage>;

type ResumeTarget = {
  branchId: BranchDocument["id"];
};

const branchPickerIconPaths: Readonly<Record<BranchDocument["id"], string>> = {
  bathroom: "/media/categories/bathtub.png",
  interior: "/media/categories/interior-room.png",
  exterior: "/media/categories/exterior.png",
  staircase: "/media/categories/stairs.png",
};

/**
 * Hub tiles with resume badge and continue dialog.
 *
 * @param props - Hub copy, icon paths and branch navigation.
 */
export function BranchPicker(props: {
  page: HubPage;
  tariffVersion: string;
  onOpenBranch: (branchId: BranchDocument["id"]) => void;
}): ReactElement {
  const storage = useMemo(() => createCalculatorStorage(), []);
  const [resumeBranches, setResumeBranches] = useState<Record<string, true>>(
    {},
  );
  const [resumeDialog, setResumeDialog] = useState<ResumeTarget | null>(null);

  useEffect(() => {
    const found = resolveHubResumeBranches({
      categoryIds: props.page.categories.map((category) => category.id),
      tariffVersion: props.tariffVersion,
      readProgress: (branchId) => storage.readProgress(branchId),
      nowMs: Date.now(),
    });
    // WHY: C4.3-6 resume badges read storage after mount for SSR parity.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- spec requires post-mount read
    setResumeBranches(found);
  }, [props.page.categories, storage, props.tariffVersion]);

  return (
    <>
      <div className="calculator-picker">
        <p className="calculator-picker__label">{props.page.pickerLabelBg}</p>
        <p className="calculator-picker__duration">
          {props.page.pickerDurationBg}
        </p>
        <div className="calculator-category-grid">
          {props.page.categories.map((category) => {
            const disabled = category.available === false;
            const hasResume = resumeBranches[category.id] === true;
            return (
              <BranchPick
                key={category.id}
                title={category.titleBg}
                description={category.descriptionBg}
                iconSrc={branchPickerIconPaths[category.id]}
                iconFallbackVariant={category.id}
                disabled={disabled}
                {...(disabled
                  ? {
                      badge: {
                        variant: "muted" as const,
                        label: props.page.soonBadgeBg,
                      },
                    }
                  : hasResume
                    ? {
                        badge: {
                          variant: "muted" as const,
                          label: props.page.resumeBadgeBg,
                        },
                      }
                    : {})}
                onClick={() => {
                  switch (
                    resolveHubBranchTileAction({
                      disabled,
                      hasStoredProgress: hasResume,
                    })
                  ) {
                    case "ignore":
                      return;
                    case "resume-dialog":
                      setResumeDialog({ branchId: category.id });
                      return;
                    case "open-branch":
                      props.onOpenBranch(category.id);
                  }
                }}
              />
            );
          })}
        </div>
      </div>
      <DecisionDialog
        open={resumeDialog !== null}
        title={props.page.resumeTitleBg}
        body={props.page.resumeBodyBg}
        confirmLabel={props.page.resumeContinueBg}
        cancelLabel={props.page.resumeRestartBg}
        onConfirm={() => {
          if (resumeDialog === null) {
            return;
          }
          const id = resumeDialog.branchId;
          setResumeDialog(null);
          props.onOpenBranch(id);
        }}
        onCancel={() => {
          if (resumeDialog === null) {
            return;
          }
          storage.clearProgress(resumeDialog.branchId);
          const branchId = resumeDialog.branchId;
          setResumeBranches((prev) =>
            Object.fromEntries(
              Object.entries(prev).filter(([key]) => key !== branchId),
            ),
          );
          const id = resumeDialog.branchId;
          setResumeDialog(null);
          props.onOpenBranch(id);
        }}
      />
    </>
  );
}
