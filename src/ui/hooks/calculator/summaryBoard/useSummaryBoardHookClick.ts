/**
 * @file Hook hand-off click handler for useSummaryBoard.
 */
"use client";

import type { SummaryBoardHookInput } from "@/contracts/calculator/questionBoardViewModel";
import { buildHandoffPayload } from "@/contracts/calculator/persistence";
import { useCallback } from "react";

/**
 * Writes the contacts hand-off payload and navigates to contacts.
 *
 * @param props - SummaryBoard hook input from useQuestionBoard.
 * @returns Click handler for the final CTA.
 */
export function useSummaryBoardHookClick(
  props: SummaryBoardHookInput,
): () => void {
  const branch = props.branch;
  const storage = props.storage;
  const tariffVersion = props.tariffVersion;
  const navigateToContacts = props.navigateToContacts;

  return useCallback(() => {
    const payload = buildHandoffPayload({
      branch,
      summary: props.summary,
      savedAt: Date.now(),
      tariffVersion,
    });
    if (payload === undefined) {
      return;
    }
    storage.writeHandoff(JSON.stringify(payload));
    navigateToContacts();
  }, [branch, navigateToContacts, props.summary, storage, tariffVersion]);
}
